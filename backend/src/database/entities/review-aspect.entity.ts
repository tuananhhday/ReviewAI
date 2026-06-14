import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Review } from './review.entity';
import { Aspect } from './aspect.entity';
import { SentimentResult } from './sentiment-result.entity';

@Entity('review_aspects')
export class ReviewAspect {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'review_id', type: 'bigint' })
  reviewId: string;

  @ManyToOne(() => Review, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'review_id' })
  review: Review;

  @Column({ name: 'aspect_id', type: 'bigint' })
  aspectId: string;

  @ManyToOne(() => Aspect, (aspect) => aspect.reviewAspects, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'aspect_id' })
  aspect: Aspect;

  @Column({ name: 'model_run_id', type: 'bigint', nullable: true })
  modelRunId: string | null;

  @Column({ name: 'extracted_text', type: 'text', nullable: true })
  extractedText: string | null;

  @Column({
    name: 'confidence_score',
    type: 'numeric',
    precision: 5,
    scale: 4,
    nullable: true,
  })
  confidenceScore: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @OneToOne(() => SentimentResult, (sentiment) => sentiment.reviewAspect)
  sentimentResult: SentimentResult;
}
