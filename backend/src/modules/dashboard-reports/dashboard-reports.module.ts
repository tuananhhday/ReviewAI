import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardReport } from '../../database/entities/dashboard-report.entity';
import { Hotel } from '../../database/entities/hotel.entity';
import { IssueCluster } from '../../database/entities/issue-cluster.entity';
import { Recommendation } from '../../database/entities/recommendation.entity';
import { Review } from '../../database/entities/review.entity';
import { DashboardReportsController } from './dashboard-reports.controller';
import { DashboardReportsService } from './dashboard-reports.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DashboardReport,
      Hotel,
      Review,
      IssueCluster,
      Recommendation,
    ]),
  ],
  controllers: [DashboardReportsController],
  providers: [DashboardReportsService],
  exports: [DashboardReportsService],
})
export class DashboardReportsModule {}
