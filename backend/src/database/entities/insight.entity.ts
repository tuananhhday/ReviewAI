import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Hotel } from './hotel.entity';
import { IssueCluster } from './issue-cluster.entity';

@Entity('insights')
export class Insight {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'hotel_id', type: 'bigint' })
  hotelId: string;

  @ManyToOne(() => Hotel, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'hotel_id' })
  hotel: Hotel;

  @Column({ name: 'issue_cluster_id', type: 'bigint', nullable: true })
  issueClusterId: string | null;

  @ManyToOne(() => IssueCluster, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'issue_cluster_id' })
  issueCluster: IssueCluster | null;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ name: 'insight_summary', type: 'text' })
  insightSummary: string;

  @Column({
    name: 'insight_type',
    type: 'varchar',
    length: 100,
    default: 'issue',
  })
  insightType: string;

  @Column({
    name: 'severity_level',
    type: 'varchar',
    length: 50,
    nullable: true,
    default: 'medium',
  })
  severityLevel: string | null;

  @Column({
    name: 'impact_score',
    type: 'numeric',
    precision: 6,
    scale: 4,
    default: 0,
  })
  impactScore: string;

  @Column({ name: 'evidence_count', type: 'int', default: 0 })
  evidenceCount: number;

  @Column({ type: 'varchar', length: 50, default: 'active' })
  status: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
