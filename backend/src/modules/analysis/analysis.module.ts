import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from '../../database/entities/review.entity';
import { Aspect } from '../../database/entities/aspect.entity';
import { ReviewAspect } from '../../database/entities/review-aspect.entity';
import { SentimentResult } from '../../database/entities/sentiment-result.entity';
import { IssueCluster } from '../../database/entities/issue-cluster.entity';
import { ReviewIssueMapping } from '../../database/entities/review-issue-mapping.entity';
import { AnalysisController } from './analysis.controller';
import { AnalysisService } from './analysis.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Review,
      Aspect,
      ReviewAspect,
      SentimentResult,
      IssueCluster,
      ReviewIssueMapping,
    ]),
  ],
  controllers: [AnalysisController],
  providers: [AnalysisService],
  exports: [AnalysisService],
})
export class AnalysisModule {}
