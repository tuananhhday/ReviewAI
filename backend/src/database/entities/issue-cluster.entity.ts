import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('issue_clusters')
export class IssueCluster {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'hotel_id', type: 'bigint' })
  hotelId: string;

  @Column({ name: 'aspect_id', type: 'bigint', nullable: true })
  aspectId: string | null;

  @Column({ name: 'issue_name', type: 'varchar', length: 255 })
  clusterName: string;

  @Column({ name: 'issue_summary', type: 'text', nullable: true })
  clusterSummary: string | null;

  @Column({
    name: 'severity_level',
    type: 'varchar',
    length: 50,
    default: 'medium',
  })
  severityLevel: string;

  @Column({ name: 'review_count', type: 'int', default: 0 })
  reviewCount: number;

  @Column({ name: 'first_seen_at', type: 'timestamptz', nullable: true })
  firstSeenAt: Date | null;

  @Column({ name: 'last_seen_at', type: 'timestamptz', nullable: true })
  lastSeenAt: Date | null;

  @Column({ type: 'varchar', length: 50, default: 'open' })
  status: string;

  @Column({
    name: 'impact_score',
    type: 'numeric',
    precision: 6,
    scale: 2,
    default: 0,
  })
  priorityScore: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
