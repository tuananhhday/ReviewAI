import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hotel } from '../../database/entities/hotel.entity';
import { Review } from '../../database/entities/review.entity';
import { IssueCluster } from '../../database/entities/issue-cluster.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Hotel)
    private readonly hotelRepository: Repository<Hotel>,

    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,

    @InjectRepository(IssueCluster)
    private readonly issueClusterRepository: Repository<IssueCluster>,
  ) {}

  async getHotelDashboard(hotelId: string) {
    const hotel = await this.hotelRepository.findOne({
      where: { id: hotelId },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    const totalReviews = await this.reviewRepository.count({
      where: { hotelId },
    });

    const analyzedReviews = await this.reviewRepository.count({
      where: {
        hotelId,
        processingStatus: 'analyzed',
      },
    });

    const openIssues = await this.issueClusterRepository.count({
      where: {
        hotelId,
        status: 'open',
      },
    });

    const reviews = await this.reviewRepository.find({
      where: { hotelId },
      order: {
        id: 'DESC',
      },
      take: 5,
      relations: {
        platform: true,
      },
    });

    const issues = await this.issueClusterRepository.find({
      where: { hotelId },
      order: {
        priorityScore: 'DESC',
        id: 'DESC',
      },
      take: 5,
    });

    const ratingRows = await this.reviewRepository
      .createQueryBuilder('review')
      .select('AVG(CAST(review.normalized_rating AS DECIMAL))', 'avgRating')
      .where('review.hotel_id = :hotelId', { hotelId })
      .getRawOne<{ avgRating: string | null }>();

    return {
      hotel: {
        id: hotel.id,
        name: hotel.name,
        city: hotel.city,
        country: hotel.country,
        starRating: hotel.starRating,
      },
      overview: {
        totalReviews,
        analyzedReviews,
        pendingReviews: totalReviews - analyzedReviews,
        openIssues,
        averageNormalizedRating: ratingRows?.avgRating
          ? Number(ratingRows.avgRating).toFixed(2)
          : null,
      },
      topIssues: issues,
      latestReviews: reviews,
    };
  }

  async getSystemDashboard() {
    const totalHotels = await this.hotelRepository.count();
    const totalReviews = await this.reviewRepository.count();
    const totalIssues = await this.issueClusterRepository.count();

    const analyzedReviews = await this.reviewRepository.count({
      where: {
        processingStatus: 'analyzed',
      },
    });

    return {
      totalHotels,
      totalReviews,
      analyzedReviews,
      pendingReviews: totalReviews - analyzedReviews,
      totalIssues,
    };
  }

  async getHotelReviewTrends(hotelId: string) {
    const hotel = await this.hotelRepository.findOne({
      where: { id: hotelId },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    const dailyReviews = await this.reviewRepository
      .createQueryBuilder('review')
      .select("TO_CHAR(review.review_date, 'YYYY-MM-DD')", 'date')
      .addSelect('COUNT(review.id)', 'reviewCount')
      .addSelect('AVG(CAST(review.normalized_rating AS DECIMAL))', 'avgRating')
      .where('review.hotel_id = :hotelId', { hotelId })
      .andWhere('review.review_date IS NOT NULL')
      .groupBy("TO_CHAR(review.review_date, 'YYYY-MM-DD')")
      .orderBy("TO_CHAR(review.review_date, 'YYYY-MM-DD')", 'ASC')
      .getRawMany<{
        date: string;
        reviewCount: string;
        avgRating: string | null;
      }>();

    return {
      hotelId,
      hotelName: hotel.name,
      trends: dailyReviews.map((row) => ({
        date: row.date,
        reviewCount: Number(row.reviewCount),
        avgRating: row.avgRating ? Number(row.avgRating).toFixed(2) : null,
      })),
    };
  }

  async getHotelIssueSummary(hotelId: string) {
    const hotel = await this.hotelRepository.findOne({
      where: { id: hotelId },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    const issues = await this.issueClusterRepository.find({
      where: { hotelId },
      order: {
        priorityScore: 'DESC',
        id: 'DESC',
      },
    });

    const summary = {
      totalIssues: issues.length,
      openIssues: issues.filter((issue) => issue.status === 'open').length,
      resolvedIssues: issues.filter((issue) => issue.status === 'resolved')
        .length,
      highSeverity: issues.filter((issue) => issue.severityLevel === 'high')
        .length,
      mediumSeverity: issues.filter((issue) => issue.severityLevel === 'medium')
        .length,
      lowSeverity: issues.filter((issue) => issue.severityLevel === 'low')
        .length,
    };

    return {
      hotelId,
      hotelName: hotel.name,
      summary,
      issues,
    };
  }
}
