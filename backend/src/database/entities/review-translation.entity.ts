import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Review } from './review.entity';

@Entity('review_translations')
export class ReviewTranslation {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'review_id', type: 'bigint' })
  reviewId: string;

  @ManyToOne(() => Review, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'review_id' })
  review: Review;

  @Column({ name: 'source_language', type: 'varchar', length: 20 })
  sourceLanguage: string;

  @Column({
    name: 'target_language',
    type: 'varchar',
    length: 20,
    default: 'vi',
  })
  targetLanguage: string;

  @Column({
    name: 'translated_title',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  translatedTitle: string | null;

  @Column({ name: 'translated_text', type: 'text' })
  translatedText: string;

  @Column({ name: 'model_name', type: 'varchar', length: 100, nullable: true })
  modelName: string | null;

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
}
