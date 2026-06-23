import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { fromSql, toSql } from 'pgvector';
import { Review } from './review.entity';

@Entity('review_embeddings')
export class ReviewEmbedding {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'review_id', type: 'bigint' })
  reviewId: string;

  @ManyToOne(() => Review, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'review_id' })
  review: Review;

  @Column({ name: 'embedding_model', type: 'varchar', length: 100 })
  embeddingModel: string;

  @Column({
    name: 'embedding',
    type: 'varchar',
    transformer: {
      to: (value?: number[] | null) => (value == null ? value : toSql(value)),
      from: (value?: string | null) =>
        value == null ? value : (fromSql(value) as number[]),
    },
  })
  embedding: number[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
