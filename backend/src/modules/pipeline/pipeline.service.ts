import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  AiClusterResult,
  AiRecommendationResult,
  AiReviewAnalysisResult,
  AnalyzeReviewBatchResponse,
} from '../ai-client/dto/analyze-review-batch.dto';
import { AiClientService } from '../ai-client/ai-client.service';
import { AiOpsService } from '../ai-ops/ai-ops.service';
import { AnalysisService } from '../analysis/analysis.service';
import { CompetitorComparisonsService } from '../competitor-comparisons/competitor-comparisons.service';
import { DashboardReportsService } from '../dashboard-reports/dashboard-reports.service';
import { InsightsService } from '../insights/insights.service';
import { RecommendationsService } from '../recommendations/recommendations.service';
import { ReviewEmbeddingsService } from '../review-embeddings/review-embeddings.service';
import { ReviewTranslationsService } from '../review-translations/review-translations.service';
import { TrendMetricsService } from '../trend-metrics/trend-metrics.service';
import { Aspect } from '../../database/entities/aspect.entity';
import { IssueCluster } from '../../database/entities/issue-cluster.entity';
import { Recommendation } from '../../database/entities/recommendation.entity';
import { ReviewAspect } from '../../database/entities/review-aspect.entity';
import { ReviewIssueMapping } from '../../database/entities/review-issue-mapping.entity';
import { ReviewResponse } from '../../database/entities/review-response.entity';
import { Review } from '../../database/entities/review.entity';
import {
  SentimentLabel,
  SentimentResult,
} from '../../database/entities/sentiment-result.entity';

const AI_ASPECT_TO_BACKEND_ASPECT: Record<string, string> = {
  room_quality: 'room',
  dining: 'food',
  service: 'service',
  cleanliness: 'room',
  location: 'location',
  pricing: 'value',
  facilities: 'service',
  staff_attitude: 'service',
};

@Injectable()
export class PipelineService {
  constructor(
    private readonly analysisService: AnalysisService,
    private readonly recommendationsService: RecommendationsService,
    private readonly aiOpsService: AiOpsService,
    private readonly competitorComparisonsService: CompetitorComparisonsService,
    private readonly dashboardReportsService: DashboardReportsService,
    private readonly insightsService: InsightsService,
    private readonly reviewEmbeddingsService: ReviewEmbeddingsService,
    private readonly reviewTranslationsService: ReviewTranslationsService,
    private readonly trendMetricsService: TrendMetricsService,
    private readonly aiClientService: AiClientService,

    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(Aspect)
    private readonly aspectRepository: Repository<Aspect>,
    @InjectRepository(ReviewAspect)
    private readonly reviewAspectRepository: Repository<ReviewAspect>,
    @InjectRepository(SentimentResult)
    private readonly sentimentResultRepository: Repository<SentimentResult>,
    @InjectRepository(IssueCluster)
    private readonly issueClusterRepository: Repository<IssueCluster>,
    @InjectRepository(ReviewIssueMapping)
    private readonly reviewIssueMappingRepository: Repository<ReviewIssueMapping>,
    @InjectRepository(Recommendation)
    private readonly recommendationRepository: Repository<Recommendation>,
    @InjectRepository(ReviewResponse)
    private readonly reviewResponseRepository: Repository<ReviewResponse>,
  ) {}

  async runHotelPipeline(hotelId: string) {
    const startedAt = new Date();
    const job = await this.aiOpsService.createJob({
      hotelId,
      jobType: 'hotel_pipeline',
      status: 'running',
      startedAt,
    });

    const translationResult =
      await this.reviewTranslationsService.processHotel(hotelId);

    await this.aiOpsService.createModelRun({
      analysisJobId: job.id,
      modelName: 'rule-based-mvp',
      taskType: 'language_detection_translation',
      status: 'success',
    });

    let analyzeResult: Record<string, unknown>;
    let issueClusterResult: Record<string, unknown>;
    let recommendationResult: Record<string, unknown>;
    let analysisMode = 'fastapi-ai-service';

    try {
      const aiResult = await this.runAiReviewIntelligence(hotelId);

      await this.aiOpsService.createModelRun({
        analysisJobId: job.id,
        modelName: 'fastapi-ai-service',
        taskType: 'review_batch_intelligence',
        latencyMs: aiResult.latencyMs,
        status: 'success',
      });

      analyzeResult = aiResult.analyzeReviews;
      issueClusterResult = aiResult.issueClusters;
      recommendationResult = aiResult.recommendations;
    } catch (error) {
      const err = error as { message?: string };
      analysisMode = 'rule-based-fallback';

      await this.aiOpsService.createModelRun({
        analysisJobId: job.id,
        modelName: 'fastapi-ai-service',
        taskType: 'review_batch_intelligence',
        status: 'failed',
        errorMessage: err.message ?? 'AI service request failed',
      });

      analyzeResult = await this.runRuleBasedAnalysis(hotelId, job.id);
      issueClusterResult = await this.runRuleBasedIssueClustering(
        hotelId,
        job.id,
      );
      recommendationResult =
        await this.recommendationsService.generateForHotel(hotelId);
    }

    const insightResult = await this.insightsService.generateForHotel(hotelId);
    const trendMetricResult =
      await this.trendMetricsService.generateForHotel(hotelId);
    let embeddingResult: Record<string, unknown>;
    try {
      embeddingResult =
        await this.reviewEmbeddingsService.generateForHotel(hotelId);
    } catch (error) {
      const err = error as { message?: string };
      embeddingResult = {
        hotelId,
        status: 'skipped',
        error: err.message ?? 'embedding generation failed',
      };
    }
    const competitorComparisonResult =
      await this.competitorComparisonsService.generateForHotel(hotelId);
    const dashboardReportResult =
      await this.dashboardReportsService.generateForHotel(hotelId);

    const finishedAt = new Date();
    const failedCount = Number(analyzeResult.failedCount ?? 0);
    const totalReviews = Number(
      analyzeResult.total ?? translationResult.totalReviews ?? 0,
    );
    const processedReviews = Number(
      analyzeResult.analyzed ?? analyzeResult.processedReviews ?? 0,
    );

    await this.aiOpsService.finishJob(job.id, {
      status: failedCount > 0 ? 'completed_with_errors' : 'completed',
      totalReviews,
      processedReviews,
      failedReviews: failedCount,
      finishedAt,
    });

    return {
      hotelId,
      status: 'completed',
      analysisMode,
      analysisJobId: job.id,
      startedAt,
      finishedAt,
      durationMs: finishedAt.getTime() - startedAt.getTime(),
      steps: {
        translation: translationResult,
        analyzeReviews: analyzeResult,
        issueClusters: issueClusterResult,
        insights: insightResult,
        recommendations: recommendationResult,
        trendMetrics: trendMetricResult,
        embeddings: embeddingResult,
        competitorComparisons: competitorComparisonResult,
        dashboardReport: dashboardReportResult,
      },
    };
  }

  private async runRuleBasedAnalysis(hotelId: string, analysisJobId: string) {
    const analyzeResult =
      await this.analysisService.analyzeReviewsByHotel(hotelId);

    await this.aiOpsService.createModelRun({
      analysisJobId,
      modelName: 'rule-based-mvp',
      taskType: 'aspect_sentiment',
      status: 'success',
    });

    return analyzeResult;
  }

  private async runRuleBasedIssueClustering(
    hotelId: string,
    analysisJobId: string,
  ) {
    const issueClusterResult =
      await this.analysisService.generateIssueClusters(hotelId);

    await this.aiOpsService.createModelRun({
      analysisJobId,
      modelName: 'rule-based-mvp',
      taskType: 'issue_clustering',
      status: 'success',
    });

    return issueClusterResult;
  }

  private async runAiReviewIntelligence(hotelId: string) {
    const reviews = await this.reviewRepository.find({
      where: {
        hotelId,
        isDuplicate: false,
      },
      order: {
        id: 'ASC',
      },
    });

    if (reviews.length === 0) {
      return {
        latencyMs: 0,
        analyzeReviews: {
          hotelId,
          total: 0,
          analyzed: 0,
          failedCount: 0,
          results: [],
          message: 'No reviews found for this hotel',
        },
        issueClusters: {
          hotelId,
          totalReviews: 0,
          totalClusters: 0,
          clusters: [],
        },
        recommendations: {
          hotelId,
          totalIssues: 0,
          totalRecommendations: 0,
          recommendations: [],
        },
      };
    }

    const startedAt = Date.now();
    const response = await this.aiClientService.analyzeReviewBatch({
      hotel_id: hotelId,
      reviews: reviews.map((review) => ({
        id: review.id,
        text: review.reviewText,
        rating: this.toNumber(review.originalRating ?? review.normalizedRating),
        language: review.language,
        source: review.platformId,
      })),
    });
    const latencyMs = Date.now() - startedAt;

    const persisted = await this.persistAiAnalysis(hotelId, reviews, response);

    return {
      latencyMs,
      analyzeReviews: {
        hotelId,
        total: reviews.length,
        analyzed: persisted.analyzedReviews,
        failedCount: reviews.length - persisted.analyzedReviews,
        results: response.reviews ?? [],
      },
      issueClusters: {
        hotelId,
        totalReviews: reviews.length,
        totalClusters: persisted.issueClusters.length,
        clusters: persisted.issueClusters,
      },
      recommendations: {
        hotelId,
        totalIssues: persisted.issueClusters.length,
        totalRecommendations: persisted.recommendations.length,
        recommendations: persisted.recommendations,
      },
    };
  }

  private async persistAiAnalysis(
    hotelId: string,
    reviews: Review[],
    response: AnalyzeReviewBatchResponse,
  ) {
    const aspects = await this.analysisService.seedDefaultAspects();
    const aspectByName = new Map(
      aspects.map((aspect) => [aspect.name, aspect]),
    );
    const reviewById = new Map(
      reviews.map((review) => [String(review.id), review]),
    );

    let analyzedReviews = 0;
    for (const result of response.reviews ?? []) {
      const review = reviewById.get(String(result.review_id));
      if (!review) continue;

      await this.persistAiReviewResult(review, result, aspectByName);
      analyzedReviews += 1;
    }

    const clusterResult = await this.persistAiClusters(
      hotelId,
      response.clusters ?? [],
      reviewById,
      aspectByName,
    );
    const recommendations = await this.persistAiRecommendations(
      hotelId,
      response.recommendations ?? [],
      clusterResult.clusterBySourceId,
    );

    return {
      analyzedReviews,
      issueClusters: clusterResult.clusters,
      recommendations,
    };
  }

  private async persistAiReviewResult(
    review: Review,
    result: AiReviewAnalysisResult,
    aspectByName: Map<string, Aspect>,
  ) {
    const languageCode = result.language?.language_code;
    if (languageCode) review.language = languageCode;

    review.processingStatus = 'analyzed';
    review.rawPayload = {
      ...(this.isPlainObject(review.rawPayload) ? review.rawPayload : {}),
      aiAnalysis: {
        source: 'fastapi-ai-service',
        analyzedAt: new Date().toISOString(),
        normalizedText: result.normalized_text ?? null,
        sanitizedText: result.sanitized_text ?? null,
        negativeAspects: result.negative_aspects ?? [],
        operationalError: result.operational_error ?? null,
      },
    };

    await this.reviewRepository.save(review);

    for (const [aiAspectName, sentiment] of Object.entries(
      result.aspects ?? {},
    )) {
      if (this.isNotMentioned(sentiment.sentiment)) continue;

      const backendAspectName = AI_ASPECT_TO_BACKEND_ASPECT[aiAspectName];
      if (!backendAspectName) continue;

      const aspect = aspectByName.get(backendAspectName);
      if (!aspect) continue;

      let reviewAspect = await this.reviewAspectRepository.findOne({
        where: {
          reviewId: review.id,
          aspectId: aspect.id,
        },
      });

      if (!reviewAspect) {
        reviewAspect = this.reviewAspectRepository.create({
          reviewId: review.id,
          aspectId: aspect.id,
          modelRunId: null,
          extractedText:
            sentiment.evidence ?? result.sanitized_text ?? review.reviewText,
          confidenceScore: '0.8500',
        });
      } else {
        reviewAspect.extractedText =
          sentiment.evidence ?? result.sanitized_text ?? review.reviewText;
        reviewAspect.confidenceScore = '0.8500';
      }

      reviewAspect = await this.reviewAspectRepository.save(reviewAspect);

      let sentimentResult = await this.sentimentResultRepository.findOne({
        where: {
          reviewAspectId: reviewAspect.id,
        },
      });

      const mappedSentiment = this.mapSentiment(sentiment.sentiment);

      if (!sentimentResult) {
        sentimentResult = this.sentimentResultRepository.create({
          reviewAspectId: reviewAspect.id,
          modelRunId: null,
          sentimentLabel: mappedSentiment.label,
          sentimentScore: mappedSentiment.score,
          confidenceScore: '0.8500',
          reason: sentiment.evidence ?? 'AI service aspect sentiment',
        });
      } else {
        sentimentResult.sentimentLabel = mappedSentiment.label;
        sentimentResult.sentimentScore = mappedSentiment.score;
        sentimentResult.confidenceScore = '0.8500';
        sentimentResult.reason =
          sentiment.evidence ?? 'AI service aspect sentiment';
      }

      await this.sentimentResultRepository.save(sentimentResult);
    }

    if (result.suggested_response) {
      await this.upsertReviewResponse(review.id, result.suggested_response);
    }
  }

  private async persistAiClusters(
    hotelId: string,
    clusters: AiClusterResult[],
    reviewById: Map<string, Review>,
    aspectByName: Map<string, Aspect>,
  ) {
    const savedClusters: IssueCluster[] = [];
    const clusterBySourceId = new Map<string, IssueCluster>();

    for (const sourceCluster of clusters) {
      const name = sourceCluster.cluster_name?.trim();
      if (!name) continue;

      const items = sourceCluster.items ?? [];
      const priorityScore = this.clampScore(sourceCluster.priority_score ?? 0);
      const severityLevel = this.priorityToSeverity(priorityScore);
      const firstAspectName = items.find((item) => item.aspect)?.aspect ?? null;
      const backendAspectName = firstAspectName
        ? AI_ASPECT_TO_BACKEND_ASPECT[firstAspectName]
        : null;
      const aspect = backendAspectName
        ? aspectByName.get(backendAspectName)
        : null;

      let cluster = await this.issueClusterRepository.findOne({
        where: {
          hotelId,
          clusterName: name,
        },
      });

      const payload = {
        hotelId,
        aspectId: aspect?.id ?? null,
        clusterName: name,
        clusterSummary: `AI detected ${items.length || sourceCluster.frequency || 0} related review(s).`,
        severityLevel,
        reviewCount: items.length || sourceCluster.frequency || 0,
        firstSeenAt: new Date(),
        lastSeenAt: new Date(),
        status: 'open',
        priorityScore: priorityScore.toFixed(2),
      };

      cluster = cluster
        ? Object.assign(cluster, payload)
        : this.issueClusterRepository.create(payload);

      cluster = await this.issueClusterRepository.save(cluster);
      savedClusters.push(cluster);

      const sourceId = sourceCluster.cluster_id ?? name;
      clusterBySourceId.set(String(sourceId), cluster);

      for (const item of items) {
        const reviewId = String(item.review_id ?? item.feedback_id ?? '');
        const review = reviewById.get(reviewId);
        if (!review) continue;

        let mapping = await this.reviewIssueMappingRepository.findOne({
          where: {
            reviewId: review.id,
            issueClusterId: cluster.id,
          },
        });

        if (!mapping) {
          mapping = this.reviewIssueMappingRepository.create({
            reviewId: review.id,
            issueClusterId: cluster.id,
            modelRunId: null,
            evidenceQuote: item.sanitized_text ?? review.reviewText,
            relevanceScore: '0.9000',
          });
        } else {
          mapping.evidenceQuote = item.sanitized_text ?? review.reviewText;
          mapping.relevanceScore = '0.9000';
        }

        await this.reviewIssueMappingRepository.save(mapping);
      }
    }

    return {
      clusters: savedClusters,
      clusterBySourceId,
    };
  }

  private async persistAiRecommendations(
    hotelId: string,
    recommendations: AiRecommendationResult[],
    clusterBySourceId: Map<string, IssueCluster>,
  ) {
    const savedRecommendations: Recommendation[] = [];

    for (const sourceRecommendation of recommendations) {
      const sourceClusterId = sourceRecommendation.cluster_id;
      const cluster = sourceClusterId
        ? clusterBySourceId.get(String(sourceClusterId))
        : undefined;

      if (!cluster) continue;

      const priorityScore = this.clampScore(
        sourceRecommendation.priority_score ?? Number(cluster.priorityScore),
      );
      const title =
        sourceRecommendation.title?.trim() || `Address: ${cluster.clusterName}`;
      const description =
        sourceRecommendation.recommendation?.trim() ||
        cluster.clusterSummary ||
        'Review the related evidence and assign an owner to fix the issue.';

      let recommendation = await this.recommendationRepository.findOne({
        where: {
          hotelId,
          issueClusterId: cluster.id,
        },
      });

      const payload = {
        hotelId,
        issueClusterId: cluster.id,
        insightId: null,
        title,
        description,
        priorityLevel: this.priorityToSeverity(priorityScore),
        impactScore: priorityScore.toFixed(4),
        effortLevel: 'medium',
        status: 'todo',
      };

      recommendation = recommendation
        ? Object.assign(recommendation, payload)
        : this.recommendationRepository.create(payload);

      savedRecommendations.push(
        await this.recommendationRepository.save(recommendation),
      );
    }

    return savedRecommendations;
  }

  private async upsertReviewResponse(reviewId: string, responseText: string) {
    let response = await this.reviewResponseRepository.findOne({
      where: {
        reviewId,
        responseType: 'ai_draft',
      },
      order: {
        id: 'DESC',
      },
    });

    if (!response) {
      response = this.reviewResponseRepository.create({
        reviewId,
        responseText,
        responseType: 'ai_draft',
        status: 'draft',
        createdByUserId: null,
        postedAt: null,
      });
    } else {
      response.responseText = responseText;
      response.status = 'draft';
    }

    return this.reviewResponseRepository.save(response);
  }

  private mapSentiment(sentiment?: string) {
    const normalized = (sentiment ?? '').toLowerCase();
    if (normalized === 'positive') {
      return { label: SentimentLabel.POSITIVE, score: '0.7000' };
    }
    if (normalized === 'negative') {
      return { label: SentimentLabel.NEGATIVE, score: '-0.7000' };
    }
    return { label: SentimentLabel.NEUTRAL, score: '0.0000' };
  }

  private isNotMentioned(sentiment?: string) {
    return (sentiment ?? '').toLowerCase() === 'not mentioned';
  }

  private priorityToSeverity(priorityScore: number) {
    if (priorityScore >= 8) return 'high';
    if (priorityScore >= 4) return 'medium';
    return 'low';
  }

  private clampScore(value: number) {
    if (!Number.isFinite(value)) return 0;
    return Math.max(0, Math.min(value, 99.99));
  }

  private toNumber(value: string | number | null | undefined) {
    if (value === null || value === undefined) return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  private isPlainObject(value: unknown): value is Record<string, unknown> {
    return Boolean(value && typeof value === 'object' && !Array.isArray(value));
  }
}
