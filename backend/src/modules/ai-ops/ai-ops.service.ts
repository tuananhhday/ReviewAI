import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnalysisJob } from '../../database/entities/analysis-job.entity';
import { ModelRun } from '../../database/entities/model-run.entity';
import { PromptVersion } from '../../database/entities/prompt-version.entity';

@Injectable()
export class AiOpsService {
  constructor(
    @InjectRepository(AnalysisJob)
    private readonly jobRepository: Repository<AnalysisJob>,
    @InjectRepository(ModelRun)
    private readonly modelRunRepository: Repository<ModelRun>,
    @InjectRepository(PromptVersion)
    private readonly promptRepository: Repository<PromptVersion>,
  ) {}

  createJob(dto: Partial<AnalysisJob>) {
    return this.jobRepository.save(
      this.jobRepository.create({
        hotelId: dto.hotelId,
        jobType: dto.jobType ?? 'hotel_pipeline',
        status: dto.status ?? 'running',
        totalReviews: dto.totalReviews ?? 0,
        processedReviews: dto.processedReviews ?? 0,
        failedReviews: dto.failedReviews ?? 0,
        errorMessage: dto.errorMessage ?? null,
        startedAt: dto.startedAt ?? new Date(),
        finishedAt: dto.finishedAt ?? null,
      }),
    );
  }

  async finishJob(id: string, patch: Partial<AnalysisJob>) {
    const job = await this.findJob(id);
    Object.assign(job, patch, { finishedAt: patch.finishedAt ?? new Date() });
    return this.jobRepository.save(job);
  }

  async findJob(id: string) {
    const job = await this.jobRepository.findOne({ where: { id } });
    if (!job) throw new NotFoundException('Analysis job not found');
    return job;
  }

  findJobsByHotel(hotelId: string) {
    return this.jobRepository.find({
      where: { hotelId },
      order: { id: 'DESC' },
    });
  }

  createModelRun(dto: Partial<ModelRun>) {
    return this.modelRunRepository.save(
      this.modelRunRepository.create({
        analysisJobId: dto.analysisJobId ?? null,
        promptVersionId: dto.promptVersionId ?? null,
        modelName: dto.modelName ?? 'rule-based-mvp',
        taskType: dto.taskType ?? 'analysis',
        inputTokens: dto.inputTokens ?? 0,
        outputTokens: dto.outputTokens ?? 0,
        costUsd: dto.costUsd ?? '0.000000',
        latencyMs: dto.latencyMs ?? null,
        status: dto.status ?? 'success',
        errorMessage: dto.errorMessage ?? null,
      }),
    );
  }

  createPromptVersion(dto: Partial<PromptVersion>) {
    return this.promptRepository.save(
      this.promptRepository.create({
        name: dto.name,
        version: dto.version,
        taskType: dto.taskType,
        promptTemplate: dto.promptTemplate,
        modelName: dto.modelName ?? null,
        isActive: dto.isActive ?? true,
      }),
    );
  }

  findPrompts() {
    return this.promptRepository.find({ order: { id: 'DESC' } });
  }

  findModelRunsByJob(analysisJobId: string) {
    return this.modelRunRepository.find({
      where: { analysisJobId },
      order: { id: 'DESC' },
    });
  }
}
