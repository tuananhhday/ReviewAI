import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AnalysisJob } from './analysis-job.entity';
import { PromptVersion } from './prompt-version.entity';

@Entity('model_runs')
export class ModelRun {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'analysis_job_id', type: 'bigint', nullable: true })
  analysisJobId: string | null;

  @ManyToOne(() => AnalysisJob, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'analysis_job_id' })
  analysisJob: AnalysisJob | null;

  @Column({ name: 'prompt_version_id', type: 'bigint', nullable: true })
  promptVersionId: string | null;

  @ManyToOne(() => PromptVersion, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'prompt_version_id' })
  promptVersion: PromptVersion | null;

  @Column({ name: 'model_name', type: 'varchar', length: 100 })
  modelName: string;

  @Column({ name: 'task_type', type: 'varchar', length: 100 })
  taskType: string;

  @Column({ name: 'input_tokens', type: 'int', default: 0 })
  inputTokens: number;

  @Column({ name: 'output_tokens', type: 'int', default: 0 })
  outputTokens: number;

  @Column({
    name: 'cost_usd',
    type: 'numeric',
    precision: 10,
    scale: 6,
    default: 0,
  })
  costUsd: string;

  @Column({ name: 'latency_ms', type: 'int', nullable: true })
  latencyMs: number | null;

  @Column({ type: 'varchar', length: 50, default: 'success' })
  status: string;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
