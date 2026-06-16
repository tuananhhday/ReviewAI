import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Aspect } from '../../database/entities/aspect.entity';
import { IssueCluster } from '../../database/entities/issue-cluster.entity';
import { Recommendation } from '../../database/entities/recommendation.entity';
import { ReviewAspect } from '../../database/entities/review-aspect.entity';
import { ReviewIssueMapping } from '../../database/entities/review-issue-mapping.entity';
import { ReviewResponse } from '../../database/entities/review-response.entity';
import { Review } from '../../database/entities/review.entity';
import { SentimentResult } from '../../database/entities/sentiment-result.entity';
import { AiClientModule } from '../ai-client/ai-client.module';
import { AiOpsModule } from '../ai-ops/ai-ops.module';
import { AnalysisModule } from '../analysis/analysis.module';
import { CompetitorComparisonsModule } from '../competitor-comparisons/competitor-comparisons.module';
import { DashboardReportsModule } from '../dashboard-reports/dashboard-reports.module';
import { InsightsModule } from '../insights/insights.module';
import { RecommendationsModule } from '../recommendations/recommendations.module';
import { ReviewEmbeddingsModule } from '../review-embeddings/review-embeddings.module';
import { ReviewTranslationsModule } from '../review-translations/review-translations.module';
import { TrendMetricsModule } from '../trend-metrics/trend-metrics.module';
import { PipelineController } from './pipeline.controller';
import { PipelineService } from './pipeline.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Review,
      Aspect,
      ReviewAspect,
      SentimentResult,
      IssueCluster,
      ReviewIssueMapping,
      Recommendation,
      ReviewResponse,
    ]),
    AiClientModule,
    AnalysisModule,
    RecommendationsModule,
    AiOpsModule,
    CompetitorComparisonsModule,
    DashboardReportsModule,
    InsightsModule,
    ReviewEmbeddingsModule,
    ReviewTranslationsModule,
    TrendMetricsModule,
  ],
  controllers: [PipelineController],
  providers: [PipelineService],
})
export class PipelineModule {}
