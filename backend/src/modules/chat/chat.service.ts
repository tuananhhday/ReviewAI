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

    const normalizedQuestion = question.toLowerCase();

    const totalReviews = await this.reviewRepository.count({
      where: { hotelId },
    });

    const analyzedReviews = await this.reviewRepository.count({
      where: {
        hotelId,
        processingStatus: 'analyzed',
      },
    });

    const topIssues = await this.issueClusterRepository.find({
      where: {
        hotelId,
      },
      order: {
        priorityScore: 'DESC',
        id: 'DESC',
      },
      take: 5,
    });

    const recommendations = await this.recommendationRepository.find({
      where: {
        hotelId,
      },
      order: {
        impactScore: 'DESC',
        id: 'DESC',
      },
      take: 5,
    });

    const ratingRow = await this.reviewRepository
      .createQueryBuilder('review')
      .select('AVG(CAST(review.normalized_rating AS DECIMAL))', 'avgRating')
      .where('review.hotel_id = :hotelId', { hotelId })
      .getRawOne<{ avgRating: string | null }>();

    const avgRating = ratingRow?.avgRating
      ? Number(ratingRow.avgRating).toFixed(2)
      : 'chưa có dữ liệu';

    let answer = '';

    if (
      normalizedQuestion.includes('tổng quan') ||
      normalizedQuestion.includes('overview') ||
      normalizedQuestion.includes('tình hình')
    ) {
      answer =
        `Tổng quan khách sạn ${hotel.name}: hiện có ${totalReviews} review, ` +
        `${analyzedReviews} review đã được phân tích. ` +
        `Điểm rating trung bình chuẩn hóa là ${avgRating}. ` +
        `Hệ thống đang ghi nhận ${topIssues.length} nhóm vấn đề nổi bật.`;
    } else if (
      normalizedQuestion.includes('vấn đề') ||
      normalizedQuestion.includes('issue') ||
      normalizedQuestion.includes('đau')
    ) {
      if (topIssues.length === 0) {
        answer =
          'Hiện chưa có issue cluster nào. Bạn cần chạy pipeline hoặc gom cụm vấn đề trước.';
      } else {
        answer =
          'Các vấn đề nổi bật nhất hiện tại là: ' +
          topIssues
            .map(
              (issue, index) =>
                `${index + 1}. ${issue.clusterName} (${issue.severityLevel}, ${issue.reviewCount} review)`,
            )
            .join('; ') +
          '.';
      }
    } else if (
      normalizedQuestion.includes('đề xuất') ||
      normalizedQuestion.includes('recommend') ||
      normalizedQuestion.includes('cải thiện')
    ) {
      if (recommendations.length === 0) {
        answer =
          'Hiện chưa có recommendation. Bạn cần chạy bước generate recommendations trước.';
      } else {
        answer =
          'Các đề xuất ưu tiên gồm: ' +
          recommendations
            .map(
              (item, index) =>
                `${index + 1}. ${item.title} - mức ưu tiên ${item.priorityLevel}, impact ${item.impactScore}`,
            )
            .join('; ') +
          '.';
      }
    } else if (
      normalizedQuestion.includes('rating') ||
      normalizedQuestion.includes('điểm')
    ) {
      answer =
        `Điểm rating trung bình chuẩn hóa hiện tại của khách sạn ${hotel.name} là ${avgRating}. ` +
        `Tổng số review đang có là ${totalReviews}.`;
    } else {
      answer =
        `Tôi đã đọc dữ liệu hiện có của khách sạn ${hotel.name}. ` +
        `Bạn có thể hỏi về tổng quan, vấn đề nổi bật, rating hoặc đề xuất cải thiện.`;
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
      },
    };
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
}
