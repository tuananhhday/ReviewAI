import { Injectable } from '@nestjs/common';
import { AiOpsService } from '../ai-ops/ai-ops.service';
import { AnalysisService } from '../analysis/analysis.service';
import { CompetitorComparisonsService } from '../competitor-comparisons/competitor-comparisons.service';
import { DashboardReportsService } from '../dashboard-reports/dashboard-reports.service';
import { InsightsService } from '../insights/insights.service';
import { RecommendationsService } from '../recommendations/recommendations.service';
import { ReviewEmbeddingsService } from '../review-embeddings/review-embeddings.service';
import { ReviewTranslationsService } from '../review-translations/review-translations.service';
import { TrendMetricsService } from '../trend-metrics/trend-metrics.service';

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

    const analyzeResult =
      await this.analysisService.analyzeReviewsByHotel(hotelId);

    await this.aiOpsService.createModelRun({
      analysisJobId: job.id,
      modelName: 'rule-based-mvp',
      taskType: 'aspect_sentiment',
      status: 'success',
    });

    const issueClusterResult =
      await this.analysisService.generateIssueClusters(hotelId);

    await this.aiOpsService.createModelRun({
      analysisJobId: job.id,
      modelName: 'rule-based-mvp',
      taskType: 'issue_clustering',
      status: 'success',
    });

    const insightResult = await this.insightsService.generateForHotel(hotelId);
    const recommendationResult =
      await this.recommendationsService.generateForHotel(hotelId);
    const trendMetricResult =
      await this.trendMetricsService.generateForHotel(hotelId);
    const embeddingResult =
      await this.reviewEmbeddingsService.generateForHotel(hotelId);
    const competitorComparisonResult =
      await this.competitorComparisonsService.generateForHotel(hotelId);
    const dashboardReportResult =
      await this.dashboardReportsService.generateForHotel(hotelId);

    const finishedAt = new Date();
    const failedCount = analyzeResult.failedCount ?? 0;

    await this.aiOpsService.finishJob(job.id, {
      status: failedCount > 0 ? 'completed_with_errors' : 'completed',
      totalReviews: analyzeResult.total ?? translationResult.totalReviews,
      processedReviews: analyzeResult.analyzed ?? 0,
      failedReviews: failedCount,
      finishedAt,
    });

    return {
      hotelId,
      status: 'completed',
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
}
