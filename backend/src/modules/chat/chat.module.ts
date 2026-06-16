import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from '../../database/entities/review.entity';
import { IssueCluster } from '../../database/entities/issue-cluster.entity';
import { Recommendation } from '../../database/entities/recommendation.entity';
import { Hotel } from '../../database/entities/hotel.entity';
import { ReviewEmbeddingsModule } from '../review-embeddings/review-embeddings.module';
import { AiClientModule } from '../ai-client/ai-client.module';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Hotel, Review, IssueCluster, Recommendation]),
    ReviewEmbeddingsModule,
    AiClientModule,
  ],
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule {}
