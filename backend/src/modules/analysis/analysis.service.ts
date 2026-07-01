import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from '../../database/entities/review.entity';
import { Aspect } from '../../database/entities/aspect.entity';
import { ReviewAspect } from '../../database/entities/review-aspect.entity';
import {
  SentimentLabel,
  SentimentResult,
} from '../../database/entities/sentiment-result.entity';
import { IssueCluster } from '../../database/entities/issue-cluster.entity';
import { ReviewIssueMapping } from '../../database/entities/review-issue-mapping.entity';

@Injectable()
export class AnalysisService {
  constructor(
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
  ) {}

  async seedDefaultAspects() {
    const aspects = [
      {
        name: 'room',
        displayNameVi: 'Phòng',
        description:
          'Chất lượng phòng, độ sạch, tiếng ồn, tiện nghi trong phòng',
      },
      {
        name: 'service',
        displayNameVi: 'Dịch vụ',
        description: 'Thái độ nhân viên, hỗ trợ khách, tốc độ xử lý yêu cầu',
      },
      {
        name: 'food',
        displayNameVi: 'Ẩm thực',
        description: 'Bữa sáng, nhà hàng, chất lượng món ăn',
      },
      {
        name: 'checkin',
        displayNameVi: 'Check-in',
        description: 'Tốc độ nhận phòng, quy trình check-in/check-out',
      },
      {
        name: 'location',
        displayNameVi: 'Vị trí',
        description: 'Vị trí khách sạn, giao thông, tiện ích xung quanh',
      },
      {
        name: 'value',
        displayNameVi: 'Giá trị',
        description: 'Mức giá so với trải nghiệm nhận được',
      },
    ];

    const result: Aspect[] = [];

    for (const item of aspects) {
      let aspect = await this.aspectRepository.findOne({
        where: { name: item.name },
      });

      if (!aspect) {
        aspect = this.aspectRepository.create({
          ...item,
          isActive: true,
        });

        aspect = await this.aspectRepository.save(aspect);
      }

      result.push(aspect);
    }

    return result;
  }

  async getAspects() {
    return this.aspectRepository.find({
      order: {
        id: 'ASC',
      },
    });
  }

  async analyzeReview(reviewId: string) {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    const aspects = await this.seedDefaultAspects();
    const text = review.reviewText.toLowerCase();

    const matchedAspectNames = new Set<string>();

    if (
      text.includes('phòng') ||
      text.includes('sạch') ||
      text.includes('ồn') ||
      text.includes('room')
    ) {
      matchedAspectNames.add('room');
    }

    if (
      text.includes('nhân viên') ||
      text.includes('dịch vụ') ||
      text.includes('service') ||
      text.includes('staff')
    ) {
      matchedAspectNames.add('service');
    }

    if (
      text.includes('ăn') ||
      text.includes('bữa sáng') ||
      text.includes('breakfast') ||
      text.includes('food')
    ) {
      matchedAspectNames.add('food');
    }

    if (
      text.includes('check-in') ||
      text.includes('checkin') ||
      text.includes('nhận phòng')
    ) {
      matchedAspectNames.add('checkin');
    }

    if (
      text.includes('vị trí') ||
      text.includes('location') ||
      text.includes('gần')
    ) {
      matchedAspectNames.add('location');
    }

    if (
      text.includes('giá') ||
      text.includes('đắt') ||
      text.includes('rẻ') ||
      text.includes('value')
    ) {
      matchedAspectNames.add('value');
    }

    if (matchedAspectNames.size === 0) {
      matchedAspectNames.add('service');
    }

    let sentimentLabel = SentimentLabel.NEUTRAL;
    let sentimentScore = '0.0000';
    let reason = 'Không phát hiện rõ cảm xúc tích cực hoặc tiêu cực.';

    const negativeWords = [
      'chậm',
      'cham',
      'slow',
      'ồn',
      'noisy',
      'noise',
      'bẩn',
      'ban',
      'dirty',
      'tệ',
      'te',
      'bad',
      'poor',
      'kém',
      'kem',
      'weak',
      'đắt',
      'dat',
      'expensive',
      'khó chịu',
      'kho chiu',
      'uncomfortable',
      'thất vọng',
      'that vong',
      'disappointed',
      'no wifi',
      'no hot water',
      'leak',
    ];
    const positiveWords = [
      'sạch',
      'sach',
      'clean',
      'tốt',
      'tot',
      'good',
      'great',
      'excellent',
      'thân thiện',
      'than thien',
      'friendly',
      'đẹp',
      'dep',
      'beautiful',
      'nice',
      'nhanh',
      'nhanh',
      'fast',
      'quick',
      'hài lòng',
      'hai long',
      'satisfied',
      'pleased',
      'love',
      'amazing',
      'perfect',
      'friendly',
    ];

    const hasWord = (src: string, searchWord: string) => {
      const escaped = searchWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = `(?<![a-zA-Z0-9\\u00C0-\\u1EF9])${escaped}(?![a-zA-Z0-9\\u00C0-\\u1EF9])`;
      const regex = new RegExp(pattern, 'i');
      return regex.test(src);
    };

    const hasNegative = negativeWords.some((word) => hasWord(text, word));
    const hasPositive = positiveWords.some((word) => hasWord(text, word));

    if (hasNegative && !hasPositive) {
      sentimentLabel = SentimentLabel.NEGATIVE;
      sentimentScore = '-0.7000';
      reason = 'Review chứa tín hiệu tiêu cực.';
    } else if (hasPositive && !hasNegative) {
      sentimentLabel = SentimentLabel.POSITIVE;
      sentimentScore = '0.7000';
      reason = 'Review chứa tín hiệu tích cực.';
    } else if (hasPositive && hasNegative) {
      sentimentLabel = SentimentLabel.NEUTRAL;
      sentimentScore = '0.1000';
      reason = 'Review có cả điểm tích cực và tiêu cực.';
    }

    const createdResults: SentimentResult[] = [];

    for (const aspectName of matchedAspectNames) {
      const aspect = aspects.find((item) => item.name === aspectName);

      if (!aspect) {
        throw new BadRequestException(`Aspect not found: ${aspectName}`);
      }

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
          extractedText: review.reviewText,
          confidenceScore: '0.8500',
        });

        reviewAspect = await this.reviewAspectRepository.save(reviewAspect);
      }

      let sentiment = await this.sentimentResultRepository.findOne({
        where: {
          reviewAspectId: reviewAspect.id,
        },
      });

      if (!sentiment) {
        sentiment = this.sentimentResultRepository.create({
          reviewAspectId: reviewAspect.id,
          modelRunId: null,
          sentimentLabel,
          sentimentScore,
          confidenceScore: '0.8000',
          reason,
        });
      } else {
        sentiment.sentimentLabel = sentimentLabel;
        sentiment.sentimentScore = sentimentScore;
        sentiment.confidenceScore = '0.8000';
        sentiment.reason = reason;
      }

      createdResults.push(await this.sentimentResultRepository.save(sentiment));
    }

    review.processingStatus = 'analyzed';
    await this.reviewRepository.save(review);

    return {
      reviewId: review.id,
      detectedAspects: Array.from(matchedAspectNames),
      sentimentLabel,
      sentimentScore,
      results: createdResults,
    };
  }

  async analyzeReviewsByHotel(hotelId: string) {
    const reviews = await this.reviewRepository.find({
      where: {
        hotelId,
        processingStatus: 'imported',
      },
      order: {
        id: 'ASC',
      },
    });

    if (reviews.length === 0) {
      return {
        hotelId,
        message: 'No imported reviews found for this hotel',
        total: 0,
        analyzed: 0,
        failed: [],
      };
    }

    const results: unknown[] = [];
    const failed: Array<{ reviewId: string; reason: string }> = [];

    for (const review of reviews) {
      try {
        const result = await this.analyzeReview(review.id);
        results.push(result);
      } catch (error) {
        const err = error as { message?: string };

        failed.push({
          reviewId: review.id,
          reason: err.message || 'Unknown analysis error',
        });
      }
    }

    return {
      hotelId,
      total: reviews.length,
      analyzed: results.length,
      failedCount: failed.length,
      failed,
      results,
    };
  }

  async getReviewAnalysis(reviewId: string) {
    return this.reviewAspectRepository.find({
      where: {
        reviewId,
      },
      relations: {
        aspect: true,
        sentimentResult: true,
      },
      order: {
        id: 'ASC',
      },
    });
  }

  async generateIssueClusters(hotelId: string) {
    const reviews = await this.reviewRepository.find({
      where: {
        hotelId,
        processingStatus: 'analyzed',
      },
      order: {
        id: 'DESC',
      },
    });

    if (reviews.length === 0) {
      return {
        hotelId,
        message: 'No analyzed reviews found for this hotel',
        clusters: [],
      };
    }

    const issueRules = [
      {
        keyword: ['check-in', 'checkin', 'nhận phòng', 'chậm'],
        name: 'Check-in chậm',
        summary: 'Khách phản ánh quá trình check-in hoặc nhận phòng còn chậm.',
        severity: 'high',
      },
      {
        keyword: ['ồn', 'tiếng ồn', 'noise'],
        name: 'Phòng ồn',
        summary: 'Khách phản ánh phòng bị ồn hoặc cách âm chưa tốt.',
        severity: 'high',
      },
      {
        keyword: ['bẩn', 'không sạch', 'dirty'],
        name: 'Vệ sinh phòng chưa tốt',
        summary: 'Khách phản ánh vấn đề vệ sinh hoặc độ sạch của phòng.',
        severity: 'high',
      },
      {
        keyword: ['bữa sáng', 'ăn sáng', 'breakfast', 'food', 'đồ ăn'],
        name: 'Chất lượng ẩm thực cần cải thiện',
        summary: 'Khách có phản hồi về bữa sáng hoặc chất lượng đồ ăn.',
        severity: 'medium',
      },
      {
        keyword: ['nhân viên', 'thái độ', 'staff', 'service'],
        name: 'Dịch vụ nhân viên chưa ổn định',
        summary: 'Khách có phản hồi về thái độ hoặc chất lượng phục vụ.',
        severity: 'medium',
      },
      {
        keyword: ['đắt', 'giá', 'không đáng', 'value'],
        name: 'Giá trị chưa tương xứng',
        summary: 'Khách cảm thấy giá chưa tương xứng với trải nghiệm.',
        severity: 'medium',
      },
    ];

    const createdClusters: IssueCluster[] = [];

    for (const rule of issueRules) {
      const matchedReviews = reviews.filter((review) => {
        const text = review.reviewText.toLowerCase();
        return rule.keyword.some((keyword) => text.includes(keyword));
      });

      if (matchedReviews.length === 0) {
        continue;
      }

      let cluster = await this.issueClusterRepository.findOne({
        where: {
          hotelId,
          clusterName: rule.name,
        },
      });

      if (!cluster) {
        const priorityScore = Math.min(matchedReviews.length * 10, 99.9999);

        cluster = this.issueClusterRepository.create({
          hotelId,
          aspectId: null,
          clusterName: rule.name,
          clusterSummary: rule.summary,
          severityLevel: rule.severity,
          reviewCount: matchedReviews.length,

          firstSeenAt: new Date(),
          lastSeenAt: new Date(),
          status: 'open',
          priorityScore: priorityScore.toFixed(4),
        });
      } else {
        const priorityScore = Math.min(matchedReviews.length * 10, 99.9999);

        cluster.reviewCount = matchedReviews.length;
        cluster.clusterSummary = rule.summary;
        cluster.severityLevel = rule.severity;
        cluster.lastSeenAt = new Date();
        cluster.priorityScore = priorityScore.toFixed(4);
      }

      cluster = await this.issueClusterRepository.save(cluster);

      for (const review of matchedReviews) {
        const existedMapping = await this.reviewIssueMappingRepository.findOne({
          where: {
            reviewId: review.id,
            issueClusterId: cluster.id,
          },
        });

        if (!existedMapping) {
          const mapping = this.reviewIssueMappingRepository.create({
            reviewId: review.id,
            issueClusterId: cluster.id,
            evidenceQuote: review.reviewText,
            relevanceScore: '0.8500',
          });

          await this.reviewIssueMappingRepository.save(mapping);
        }
      }

      createdClusters.push(cluster);
    }

    return {
      hotelId,
      totalReviews: reviews.length,
      totalClusters: createdClusters.length,
      clusters: createdClusters,
    };
  }

  async getIssueClusters(hotelId: string) {
    return this.issueClusterRepository.find({
      where: {
        hotelId,
      },
      order: {
        priorityScore: 'DESC',
        id: 'DESC',
      },
    });
  }

  async getHotelAspectSentiment(hotelId: string) {
    const aspects = await this.aspectRepository.find({
      where: { isActive: true },
    });

    const rawMetrics = await this.reviewAspectRepository
      .createQueryBuilder('ra')
      .innerJoin('ra.review', 'r')
      .innerJoin('ra.aspect', 'a')
      .innerJoin('ra.sentimentResult', 'sr')
      .select('a.id', 'aspectId')
      .addSelect(
        "SUM(CASE WHEN LOWER(sr.sentimentLabel) = 'positive' THEN 1 ELSE 0 END)",
        'positive',
      )
      .addSelect(
        "SUM(CASE WHEN LOWER(sr.sentimentLabel) = 'neutral' THEN 1 ELSE 0 END)",
        'neutral',
      )
      .addSelect(
        "SUM(CASE WHEN LOWER(sr.sentimentLabel) = 'negative' THEN 1 ELSE 0 END)",
        'negative',
      )
      .addSelect('AVG(CAST(sr.sentimentScore AS DECIMAL))', 'avgScore')
      .where('r.hotelId = :hotelId', { hotelId })
      .groupBy('a.id')
      .getRawMany();

    const metricsMap = new Map(rawMetrics.map((m) => [m.aspectId, m]));

    return aspects.map((aspect) => {
      const metric = metricsMap.get(aspect.id);
      if (!metric) {
        return {
          name: aspect.displayNameVi,
          positive: 0,
          neutral: 0,
          negative: 0,
          score: 5.0,
        };
      }

      const positiveCount = Number(metric.positive);
      const neutralCount = Number(metric.neutral);
      const negativeCount = Number(metric.negative);
      const totalCount = positiveCount + neutralCount + negativeCount;

      const positivePct =
        totalCount > 0 ? Math.round((positiveCount / totalCount) * 100) : 0;
      const neutralPct =
        totalCount > 0 ? Math.round((neutralCount / totalCount) * 100) : 0;
      const negativePct =
        totalCount > 0 ? Math.max(0, 100 - positivePct - neutralPct) : 0;

      const rawAvg = metric.avgScore !== null ? Number(metric.avgScore) : 0;
      const score = Number(((rawAvg + 1) * 5).toFixed(1));

      return {
        name: aspect.displayNameVi,
        positive: positivePct,
        neutral: neutralPct,
        negative: negativePct,
        score,
      };
    });
  }

  async getHotelAspectEvidence(hotelId: string) {
    const aspects = await this.aspectRepository.find({
      where: { isActive: true },
    });

    const evidenceList: any[] = [];

    for (const aspect of aspects) {
      const reviewAspects = await this.reviewAspectRepository.find({
        where: {
          aspectId: aspect.id,
          review: { hotelId },
        },
        relations: {
          review: true,
          sentimentResult: true,
        },
        order: {
          id: 'DESC',
        },
        take: 2,
      });

      if (reviewAspects.length === 0) {
        continue;
      }

      const confidenceSum = reviewAspects.reduce(
        (sum, ra) =>
          sum + (ra.confidenceScore ? Number(ra.confidenceScore) : 0.85),
        0,
      );
      const confidence = Math.round(
        (confidenceSum / reviewAspects.length) * 100,
      );

      const reviewTexts = reviewAspects.map((ra) => {
        const textSnippet =
          ra.review.reviewText.slice(0, 150) +
          (ra.review.reviewText.length > 150 ? '...' : '');
        return `Review #${ra.review.id}: ${textSnippet}`;
      });

      const sampleSentiment = reviewAspects[0]?.sentimentResult;
      const reason =
        sampleSentiment?.reason ||
        `Cảm nhận về ${aspect.displayNameVi.toLowerCase()} được ghi nhận trong đánh giá của khách.`;

      evidenceList.push({
        aspect: aspect.displayNameVi,
        confidence,
        reason,
        reviews: reviewTexts,
      });
    }

    return evidenceList;
  }
}
