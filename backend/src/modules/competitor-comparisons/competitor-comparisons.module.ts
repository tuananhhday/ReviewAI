import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompetitorComparison } from '../../database/entities/competitor-comparison.entity';
import { CompetitorHotel } from '../../database/entities/competitor-hotel.entity';
import { Review } from '../../database/entities/review.entity';
import { CompetitorComparisonsController } from './competitor-comparisons.controller';
import { CompetitorComparisonsService } from './competitor-comparisons.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([CompetitorComparison, CompetitorHotel, Review]),
  ],
  controllers: [CompetitorComparisonsController],
  providers: [CompetitorComparisonsService],
  exports: [CompetitorComparisonsService],
})
export class CompetitorComparisonsModule {}
