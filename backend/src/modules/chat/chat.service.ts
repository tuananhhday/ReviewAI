import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hotel } from '../../database/entities/hotel.entity';
import { Review } from '../../database/entities/review.entity';
import { IssueCluster } from '../../database/entities/issue-cluster.entity';
import { Recommendation } from '../../database/entities/recommendation.entity';
import { ReviewEmbeddingsService } from '../review-embeddings/review-embeddings.service';
import { AiClientService } from '../ai-client/ai-client.service';


const NEGATIVE_REVIEW_THRESHOLD = 6.5;
const SEMANTIC_TOP_K = 5;

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Hotel)
    private readonly hotelRepository: Repository<Hotel>,

    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,

    @InjectRepository(IssueCluster)
    private readonly issueClusterRepository: Repository<IssueCluster>,

    @InjectRepository(Recommendation)
    private readonly recommendationRepository: Repository<Recommendation>,

    private readonly reviewEmbeddingsService: ReviewEmbeddingsService,
    private readonly aiClientService: AiClientService,
  ) {}

  async askHotelAssistant(hotelId: string, question: string) {
    if (!question || question.trim().length === 0) {
      throw new BadRequestException('Question is required');
    }

    const hotel = await this.hotelRepository.findOne({
      where: { id: hotelId },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    const normalizedQuestion = question.trim().toLowerCase();
    const asciiQuestion = this.toAscii(normalizedQuestion);

    const [
      totalReviews,
      analyzedReviews,
      topIssues,
      recommendations,
      ratingRow,
      negativeReviewCount,
      negativeReviews,
      monthlyComparison,
    ] = await Promise.all([
      this.reviewRepository.count({
        where: { hotelId },
      }),
      this.reviewRepository.count({
        where: {
          hotelId,
          processingStatus: 'analyzed',
        },
      }),
      this.issueClusterRepository.find({
        where: {
          hotelId,
        },
        order: {
          priorityScore: 'DESC',
          id: 'DESC',
        },
        take: 5,
      }),
      this.recommendationRepository.find({
        where: {
          hotelId,
        },
        order: {
          impactScore: 'DESC',
          id: 'DESC',
        },
        take: 5,
      }),
      this.reviewRepository
        .createQueryBuilder('review')
        .select('AVG(CAST(review.normalized_rating AS DECIMAL))', 'avgRating')
        .where('review.hotel_id = :hotelId', { hotelId })
        .getRawOne<{ avgRating: string | null }>(),
      this.countNegativeReviews(hotelId),
      this.getNegativeReviews(hotelId),
      this.getMonthlyComparison(hotelId),
    ]);

    const avgRating = ratingRow?.avgRating
      ? Number(ratingRow.avgRating).toFixed(2)
      : 'chưa có dữ liệu';

    const relevantReviews = await this.getRelevantReviews(hotelId, question);

    const contextString = [
      `Hotel Name: ${hotel.name}`,
      `Description: ${hotel.description ?? 'N/A'}`,
      `Star Rating: ${hotel.starRating ? hotel.starRating + ' stars' : 'N/A'}`,
      `Address: ${hotel.address ?? 'N/A'}, ${hotel.city ?? ''}, ${hotel.country ?? ''}`,
      `Top Issues:`,
      ...topIssues.map((issue) => `- ${issue.clusterName} (severity: ${issue.severityLevel}, count: ${issue.reviewCount}, priority score: ${issue.priorityScore})`),
      `Recommendations:`,
      ...recommendations.map((rec) => `- ${rec.title}: ${rec.description} (priority: ${rec.priorityLevel}, impact: ${rec.impactScore})`),
      `Relevant Customer Reviews:`,
      ...relevantReviews.map((rev) => `- Rating ${rev.rating}/10: "${rev.text}"`),
    ].join('\n');

    let answer = '';
    try {
      const chatResponse = await this.aiClientService.chat(question, contextString, hotelId);
      answer = chatResponse.response;
    } catch (error) {
      // Fallback to rule-based template answers if FastAPI AI service is down
      if (this.matchesIntent(normalizedQuestion, asciiQuestion, ['tổng quan', 'overview', 'tình hình', 'tóm tắt', 'hôm nay', 'nhanh', 'summary'])) {
        answer = this.buildOverviewAnswer({
          hotelName: hotel.name,
          totalReviews,
          analyzedReviews,
          avgRating,
          topIssues,
          recommendations,
          negativeReviewCount,
        });
      } else if (this.matchesIntent(normalizedQuestion, asciiQuestion, ['review tiêu cực', 'tiêu cực', 'negative', '1 sao', '2 sao', 'xấu', 'phàn nàn', 'complaint', 'cần xử lý', 'xử lý'])) {
        answer = this.buildNegativeReviewsAnswer({
          hotelName: hotel.name,
          negativeReviewCount,
          negativeReviews,
          topIssues,
          recommendations,
        });
      } else if (this.matchesIntent(normalizedQuestion, asciiQuestion, ['so sánh', 'tháng trước', 'xu hướng', 'trend', 'compare', 'tăng', 'giảm'])) {
        answer = this.buildTrendAnswer({
          hotelName: hotel.name,
          monthlyComparison,
        });
      } else if (this.matchesIntent(normalizedQuestion, asciiQuestion, ['vấn đề', 'issue', 'đau', 'lặp lại', 'top vấn đề', 'open'])) {
        answer = this.buildIssuesAnswer(topIssues);
      } else if (this.matchesIntent(normalizedQuestion, asciiQuestion, ['đề xuất', 'recommend', 'cải thiện', 'ưu tiên', 'hành động'])) {
        answer = this.buildRecommendationsAnswer(recommendations);
      } else if (this.matchesIntent(normalizedQuestion, asciiQuestion, ['rating', 'điểm', 'sao'])) {
        answer = this.buildRatingAnswer({
          hotelName: hotel.name,
          avgRating,
          totalReviews,
          negativeReviewCount,
        });
      } else {
        answer = this.buildOverviewAnswer({
          hotelName: hotel.name,
          totalReviews,
          analyzedReviews,
          avgRating,
          topIssues,
          recommendations,
          negativeReviewCount,
        });
      }
    }

    return {
      hotelId,
      hotelName: hotel.name,
      question,
      answer,
      context: {
        totalReviews,
        analyzedReviews,
        averageRating: avgRating,
        topIssues,
        recommendations,
        negativeReviews: negativeReviews.map((review) => ({
          id: review.id,
          rating: review.normalizedRating,
          title: review.reviewTitle,
          text: this.truncate(review.reviewText, 180),
        })),
        relevantReviews,
        monthlyComparison,
      },
    };
  }

  private async getRelevantReviews(hotelId: string, question: string) {
    try {
      const hits = await this.reviewEmbeddingsService.search(
        hotelId,
        question,
        SEMANTIC_TOP_K,
      );

      return hits
        .filter((hit) => hit.review)
        .map((hit) => ({
          id: hit.reviewId,
          score: hit.score,
          rating: hit.review?.normalizedRating ?? null,
          title: hit.review?.reviewTitle ?? null,
          text: this.truncate(hit.review?.reviewText, 180),
        }));
    } catch {
      return [];
    }
  }

  getSuggestedQuestions(hotelId: string) {
    return {
      hotelId,
      questions: [
        'Tổng quan tình hình khách sạn này thế nào?',
        'Vấn đề nổi bật nhất hiện tại là gì?',
        'Có đề xuất cải thiện nào cần ưu tiên?',
        'Điểm rating trung bình hiện tại là bao nhiêu?',
        'Những issue nào đang open?',
      ],
    };
  }

  private async countNegativeReviews(hotelId: string) {
    return this.reviewRepository
      .createQueryBuilder('review')
      .where('review.hotel_id = :hotelId', { hotelId })
      .andWhere('review.is_duplicate = false')
      .andWhere('review.normalized_rating IS NOT NULL')
      .andWhere('CAST(review.normalized_rating AS DECIMAL) <= :threshold', {
        threshold: NEGATIVE_REVIEW_THRESHOLD,
      })
      .getCount();
  }

  private async getNegativeReviews(hotelId: string) {
    return this.reviewRepository
      .createQueryBuilder('review')
      .where('review.hotel_id = :hotelId', { hotelId })
      .andWhere('review.is_duplicate = false')
      .andWhere('review.normalized_rating IS NOT NULL')
      .andWhere('CAST(review.normalized_rating AS DECIMAL) <= :threshold', {
        threshold: NEGATIVE_REVIEW_THRESHOLD,
      })
      .orderBy('CAST(review.normalized_rating AS DECIMAL)', 'ASC')
      .addOrderBy('review.review_date', 'DESC', 'NULLS LAST')
      .addOrderBy('review.id', 'DESC')
      .take(5)
      .getMany();
  }

  private async getMonthlyComparison(hotelId: string) {
    return this.reviewRepository
      .createQueryBuilder('review')
      .select("TO_CHAR(DATE_TRUNC('month', review.review_date), 'YYYY-MM')", 'period')
      .addSelect('COUNT(review.id)', 'reviewCount')
      .addSelect('AVG(CAST(review.normalized_rating AS DECIMAL))', 'avgRating')
      .addSelect(
        `SUM(CASE WHEN review.normalized_rating IS NOT NULL AND CAST(review.normalized_rating AS DECIMAL) <= :threshold THEN 1 ELSE 0 END)`,
        'negativeReviews',
      )
      .where('review.hotel_id = :hotelId', { hotelId })
      .andWhere('review.review_date IS NOT NULL')
      .setParameter('threshold', NEGATIVE_REVIEW_THRESHOLD)
      .groupBy("DATE_TRUNC('month', review.review_date)")
      .orderBy("DATE_TRUNC('month', review.review_date)", 'DESC')
      .limit(2)
      .getRawMany<{
        period: string;
        reviewCount: string;
        avgRating: string | null;
        negativeReviews: string | null;
      }>();
  }

  private buildOverviewAnswer(input: {
    hotelName: string;
    totalReviews: number;
    analyzedReviews: number;
    avgRating: string;
    topIssues: IssueCluster[];
    recommendations: Recommendation[];
    negativeReviewCount: number;
  }) {
    const topIssue = input.topIssues[0];
    const topRecommendation = input.recommendations[0];

    return [
      `**Tóm tắt nhanh - ${input.hotelName}**`,
      `- Tổng ${input.totalReviews} review; ${input.analyzedReviews} review đã phân tích.`,
      `- Rating trung bình chuẩn hóa: **${input.avgRating}**.`,
      `- Có **${input.negativeReviewCount} review tiêu cực** cần theo dõi theo ngưỡng <= ${NEGATIVE_REVIEW_THRESHOLD}/10.`,
      topIssue
        ? `- Vấn đề ưu tiên nhất: **${topIssue.clusterName}** (${topIssue.severityLevel}, ${topIssue.reviewCount} review, impact ${this.formatScore(topIssue.priorityScore)}).`
        : '- Chưa có nhóm vấn đề nổi bật; nên chạy pipeline phân tích trước.',
      topRecommendation
        ? `- Hành động gợi ý: **${topRecommendation.title}** (${topRecommendation.priorityLevel}, impact ${this.formatScore(topRecommendation.impactScore)}).`
        : '- Chưa có recommendation; nên tạo đề xuất sau khi gom cụm vấn đề.',
    ].join('\n');
  }

  private buildNegativeReviewsAnswer(input: {
    hotelName: string;
    negativeReviewCount: number;
    negativeReviews: Review[];
    topIssues: IssueCluster[];
    recommendations: Recommendation[];
  }) {
    if (input.negativeReviewCount === 0) {
      return [
        `**Review tiêu cực cần xử lý - ${input.hotelName}**`,
        `Chưa thấy review nào có rating <= ${NEGATIVE_REVIEW_THRESHOLD}/10 trong dữ liệu hiện tại.`,
        'Bạn vẫn nên theo dõi các issue cluster vì review trung tính cũng có thể chứa dấu hiệu vận hành cần xử lý.',
      ].join('\n');
    }

    const issueLines = input.topIssues.slice(0, 3).map((issue, index) => {
      return `${index + 1}. **${issue.clusterName}** - ${issue.severityLevel}, ${issue.reviewCount} review, impact ${this.formatScore(issue.priorityScore)}`;
    });

    const recommendationLines = input.recommendations.slice(0, 3).map((item, index) => {
      return `${index + 1}. ${item.title} (${item.priorityLevel}, effort ${item.effortLevel})`;
    });

    const reviewLines = input.negativeReviews.slice(0, 3).map((review, index) => {
      const rating = review.normalizedRating ? `${Number(review.normalizedRating).toFixed(1)}/10` : 'chưa có rating';
      return `${index + 1}. ${rating} - "${this.truncate(review.reviewText, 160)}"`;
    });

    return [
      `**Review tiêu cực cần xử lý - ${input.hotelName}**`,
      `- Có **${input.negativeReviewCount} review tiêu cực** theo ngưỡng <= ${NEGATIVE_REVIEW_THRESHOLD}/10.`,
      issueLines.length > 0
        ? `\n**Ưu tiên xử lý theo cụm vấn đề:**\n${issueLines.join('\n')}`
        : '\n**Ưu tiên xử lý theo cụm vấn đề:** chưa có issue cluster.',
      reviewLines.length > 0
        ? `\n**Ví dụ review cần xem trước:**\n${reviewLines.join('\n')}`
        : '\n**Ví dụ review cần xem trước:** chưa có review điểm thấp để hiển thị.',
      recommendationLines.length > 0
        ? `\n**Hành động gợi ý:**\n${recommendationLines.join('\n')}`
        : '\n**Hành động gợi ý:** chạy pipeline recommendation để có action cụ thể.',
    ].join('\n');
  }

  private buildIssuesAnswer(topIssues: IssueCluster[]) {
    if (topIssues.length === 0) {
      return 'Hiện chưa có issue cluster nào. Bạn cần chạy pipeline hoặc gom cụm vấn đề trước.';
    }

    return [
      '**Top vấn đề lặp lại cần theo dõi**',
      ...topIssues.map(
        (issue, index) =>
          `${index + 1}. **${issue.clusterName}** - ${issue.severityLevel}, ${issue.reviewCount} review, impact ${this.formatScore(issue.priorityScore)}, trạng thái ${issue.status}.`,
      ),
      'Nên xử lý theo thứ tự impact cao trước, sau đó kiểm tra lại review evidence trong từng cụm.',
    ].join('\n');
  }

  private buildRecommendationsAnswer(recommendations: Recommendation[]) {
    if (recommendations.length === 0) {
      return 'Hiện chưa có recommendation. Bạn cần chạy bước generate recommendations trước.';
    }

    return [
      '**Đề xuất ưu tiên cải thiện**',
      ...recommendations.map(
        (item, index) =>
          `${index + 1}. **${item.title}** - mức ${item.priorityLevel}, impact ${this.formatScore(item.impactScore)}, effort ${item.effortLevel}. ${this.truncate(item.description, 140)}`,
      ),
    ].join('\n');
  }

  private buildRatingAnswer(input: {
    hotelName: string;
    avgRating: string;
    totalReviews: number;
    negativeReviewCount: number;
  }) {
    return [
      `**Rating hiện tại - ${input.hotelName}**`,
      `- Rating trung bình chuẩn hóa: **${input.avgRating}**.`,
      `- Tổng số review: ${input.totalReviews}.`,
      `- Review tiêu cực theo ngưỡng <= ${NEGATIVE_REVIEW_THRESHOLD}/10: ${input.negativeReviewCount}.`,
      'Nếu muốn kéo rating lên, nên ưu tiên các cụm issue có impact cao và phản hồi trước các review điểm thấp.',
    ].join('\n');
  }

  private buildTrendAnswer(input: {
    hotelName: string;
    monthlyComparison: Array<{
      period: string;
      reviewCount: string;
      avgRating: string | null;
      negativeReviews: string | null;
    }>;
  }) {
    const [latest, previous] = input.monthlyComparison;

    if (!latest) {
      return `Chưa có dữ liệu theo tháng cho ${input.hotelName}. Cần review có review_date để so sánh xu hướng.`;
    }

    if (!previous) {
      return [
        `**Xu hướng gần nhất - ${input.hotelName}**`,
        `- Tháng ${latest.period}: ${latest.reviewCount} review, rating trung bình ${this.formatScore(latest.avgRating)}, review tiêu cực ${latest.negativeReviews ?? 0}.`,
        'Chưa đủ tháng trước để so sánh trực tiếp.',
      ].join('\n');
    }

    const latestRating = Number(latest.avgRating ?? 0);
    const previousRating = Number(previous.avgRating ?? 0);
    const ratingDelta = latestRating - previousRating;
    const latestNegative = Number(latest.negativeReviews ?? 0);
    const previousNegative = Number(previous.negativeReviews ?? 0);
    const negativeDelta = latestNegative - previousNegative;

    return [
      `**So sánh tháng gần nhất - ${input.hotelName}**`,
      `- ${latest.period}: ${latest.reviewCount} review, rating ${this.formatScore(latest.avgRating)}, review tiêu cực ${latestNegative}.`,
      `- ${previous.period}: ${previous.reviewCount} review, rating ${this.formatScore(previous.avgRating)}, review tiêu cực ${previousNegative}.`,
      `- Chênh lệch rating: ${ratingDelta >= 0 ? '+' : ''}${ratingDelta.toFixed(2)} điểm.`,
      `- Review tiêu cực: ${negativeDelta >= 0 ? '+' : ''}${negativeDelta} so với tháng trước.`,
      negativeDelta > 0
        ? 'Cần ưu tiên rà soát các cụm issue mới nhất vì review tiêu cực đang tăng.'
        : 'Review tiêu cực không tăng; tiếp tục theo dõi các cụm issue impact cao.',
    ].join('\n');
  }

  private matchesIntent(question: string, asciiQuestion: string, terms: string[]) {
    return terms.some((term) => {
      const normalizedTerm = term.toLowerCase();
      return (
        question.includes(normalizedTerm) ||
        asciiQuestion.includes(this.toAscii(normalizedTerm))
      );
    });
  }

  private toAscii(value: string) {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  }

  private formatScore(value: string | number | null) {
    if (value == null) return 'chưa có dữ liệu';
    const numberValue = Number(value);
    if (Number.isNaN(numberValue)) return String(value);
    return numberValue.toFixed(2);
  }

  private truncate(value: string | null | undefined, maxLength: number) {
    const text = (value ?? '').replace(/\s+/g, ' ').trim();
    if (text.length <= maxLength) return text;
    return `${text.slice(0, maxLength - 1).trim()}…`;
  }
}
