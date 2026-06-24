import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalysisJob } from '../../database/entities/analysis-job.entity';
import { ModelRun } from '../../database/entities/model-run.entity';
import { PromptVersion } from '../../database/entities/prompt-version.entity';
import { AiOpsController } from './ai-ops.controller';
import { AiOpsService } from './ai-ops.service';
import { AnalysisModule } from '../analysis/analysis.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AnalysisJob, ModelRun, PromptVersion]),
    AnalysisModule,
  ],
  controllers: [AiOpsController],
  providers: [AiOpsService],
  exports: [AiOpsService],
})
export class AiOpsModule {}
