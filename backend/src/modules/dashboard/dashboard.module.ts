import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from '../../database/entities/review.entity';
import { IssueCluster } from '../../database/entities/issue-cluster.entity';
import { Hotel } from '../../database/entities/hotel.entity';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [TypeOrmModule.forFeature([Review, IssueCluster, Hotel])],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
