import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DashboardReport } from '../../database/entities/dashboard-report.entity';
import { Hotel } from '../../database/entities/hotel.entity';
import { IssueCluster } from '../../database/entities/issue-cluster.entity';
import { Recommendation } from '../../database/entities/recommendation.entity';
import { Review } from '../../database/entities/review.entity';

@Injectable()
export class DashboardReportsService {
  constructor(
    @InjectRepository(DashboardReport)
    private readonly reportRepository: Repository<DashboardReport>,
    @InjectRepository(Hotel)
    private readonly hotelRepository: Repository<Hotel>,
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(IssueCluster)
    private readonly issueRepository: Repository<IssueCluster>,
    @InjectRepository(Recommendation)
    private readonly recommendationRepository: Repository<Recommendation>,
  ) {}

  async generateForHotel(hotelId: string, reportType = 'weekly') {
    const hotel = await this.hotelRepository.findOne({
      where: { id: hotelId },
    });
    if (!hotel) throw new NotFoundException('Hotel not found');

    const today = new Date();
    const periodEnd = today.toISOString().slice(0, 10);
    const periodStartDate = new Date(today);
    periodStartDate.setDate(periodStartDate.getDate() - 6);
    const periodStart = periodStartDate.toISOString().slice(0, 10);

    const totalReviews = await this.reviewRepository.count({
      where: { hotelId },
    });
    const openIssues = await this.issueRepository.count({
      where: { hotelId, status: 'open' },
    });
    const recommendations = await this.recommendationRepository.find({
      where: { hotelId },
      order: { impactScore: 'DESC' },
      take: 5,
    });

    const report = this.reportRepository.create({
      hotelId,
      reportName: `${hotel.name} ${reportType} dashboard`,
      reportType,
      periodStart,
      periodEnd,
      reportJson: {
        hotel: { id: hotel.id, name: hotel.name, city: hotel.city },
        overview: { totalReviews, openIssues },
        topRecommendations: recommendations,
      },
    });

    return this.reportRepository.save(report);
  }

  findByHotel(hotelId: string) {
    return this.reportRepository.find({
      where: { hotelId },
      order: { id: 'DESC' },
    });
  }
}
