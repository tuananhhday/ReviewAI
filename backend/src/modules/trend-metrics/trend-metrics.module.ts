import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from '../../database/entities/review.entity';
import { TrendMetric } from '../../database/entities/trend-metric.entity';
import { TrendMetricsController } from './trend-metrics.controller';
import { TrendMetricsService } from './trend-metrics.service';

@Module({
  imports: [TypeOrmModule.forFeature([Review, TrendMetric])],
  controllers: [TrendMetricsController],
  providers: [TrendMetricsService],
  exports: [TrendMetricsService],
})
export class TrendMetricsModule {}
