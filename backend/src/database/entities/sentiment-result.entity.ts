import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ReviewAspect } from './review-aspect.entity';

export enum SentimentLabel {
  POSITIVE = 'positive',
  NEUTRAL = 'neutral',
  NEGATIVE = 'negative',
}

@Entity('sentiment_results')
export class SentimentResult {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'review_aspect_id', type: 'bigint', unique: true })
  reviewAspectId: string;

  @OneToOne(
    () => ReviewAspect,
    (reviewAspect) => reviewAspect.sentimentResult,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({ name: 'review_aspect_id' })
  reviewAspect: ReviewAspect;

  @Column({ name: 'model_run_id', type: 'bigint', nullable: true })
  modelRunId: string | null;

  @Column({ name: 'sentiment_label', type: 'varchar', length: 50 })
  sentimentLabel: SentimentLabel;

  @Column({
    name: 'sentiment_score',
    type: 'numeric',
    precision: 6,
    scale: 4,
  })
  sentimentScore: string;

  @Column({
    name: 'confidence_score',
    type: 'numeric',
    precision: 5,
    scale: 4,
    nullable: true,
  })
  confidenceScore: string | null;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
