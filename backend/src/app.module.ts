import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { HotelsModule } from './modules/hotels/hotels.module';
import { PlatformsModule } from './modules/platforms/platforms.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { AnalysisModule } from './modules/analysis/analysis.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { RecommendationsModule } from './modules/recommendations/recommendations.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { ChatModule } from './modules/chat/chat.module';
import { PipelineModule } from './modules/pipeline/pipeline.module';
import { IssuesModule } from './modules/issues/issues.module';
import { CompetitorsModule } from './modules/competitors/competitors.module';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';
import { HotelPlatformAccountsModule } from './modules/hotel-platform-accounts/hotel-platform-accounts.module';
import { ImportBatchesModule } from './modules/import-batches/import-batches.module';
import { ReviewTranslationsModule } from './modules/review-translations/review-translations.module';
import { AiOpsModule } from './modules/ai-ops/ai-ops.module';
import { InsightsModule } from './modules/insights/insights.module';
import { TrendMetricsModule } from './modules/trend-metrics/trend-metrics.module';
import { CompetitorComparisonsModule } from './modules/competitor-comparisons/competitor-comparisons.module';
import { DashboardReportsModule } from './modules/dashboard-reports/dashboard-reports.module';
import { ReviewEmbeddingsModule } from './modules/review-embeddings/review-embeddings.module';
import { AiClientModule } from './modules/ai-client/ai-client.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      autoLoadEntities: true,
      synchronize: false,
    }),

    AuthModule,
    UsersModule,
    OrganizationsModule,
    HotelsModule,
    PlatformsModule,
    ReviewsModule,
    AnalysisModule,
    DashboardModule,
    RecommendationsModule,
    UploadsModule,
    ChatModule,
    PipelineModule,
    IssuesModule,
    CompetitorsModule,
    AuditLogsModule,
    HotelPlatformAccountsModule,
    ImportBatchesModule,
    ReviewTranslationsModule,
    AiOpsModule,
    InsightsModule,
    TrendMetricsModule,
    CompetitorComparisonsModule,
    DashboardReportsModule,
    ReviewEmbeddingsModule,
    AiClientModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
