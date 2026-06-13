import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from '../../database/entities/review.entity';
import { ReviewTranslation } from '../../database/entities/review-translation.entity';
import { ReviewTranslationsController } from './review-translations.controller';
import { ReviewTranslationsService } from './review-translations.service';

@Module({
  imports: [TypeOrmModule.forFeature([Review, ReviewTranslation])],
  controllers: [ReviewTranslationsController],
  providers: [ReviewTranslationsService],
  exports: [ReviewTranslationsService],
})
export class ReviewTranslationsModule {}
