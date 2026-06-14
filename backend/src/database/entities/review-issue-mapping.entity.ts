import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Review } from './review.entity';
import { IssueCluster } from './issue-cluster.entity';

@Entity('review_issue_mappings')
export class ReviewIssueMapping {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'review_id', type: 'bigint' })
  reviewId: string;

  @ManyToOne(() => Review, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'review_id' })
  review: Review;

  @Column({ name: 'issue_cluster_id', type: 'bigint' })
  issueClusterId: string;

  @ManyToOne(() => IssueCluster, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'issue_cluster_id' })
  issueCluster: IssueCluster;

  @Column({ name: 'model_run_id', type: 'bigint', nullable: true })
  modelRunId: string | null;

  @Column({ name: 'evidence_quote', type: 'text', nullable: true })
  evidenceQuote: string | null;

  @Column({
    name: 'similarity_score',
    type: 'numeric',
    precision: 5,
    scale: 4,
    nullable: true,
  })
  relevanceScore: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
