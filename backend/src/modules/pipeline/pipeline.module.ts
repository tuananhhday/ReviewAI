import { Module } from '@nestjs/common';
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
