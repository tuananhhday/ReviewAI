import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewEmbedding } from '../../database/entities/review-embedding.entity';
import { Review } from '../../database/entities/review.entity';
import { ReviewEmbeddingsController } from './review-embeddings.controller';
import { ReviewEmbeddingsService } from './review-embeddings.service';

@Module({
  imports: [TypeOrmModule.forFeature([Review, ReviewEmbedding])],
  controllers: [ReviewEmbeddingsController],
  providers: [ReviewEmbeddingsService],
  exports: [ReviewEmbeddingsService],
})
export class ReviewEmbeddingsModule {}
