import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('recommendations')
export class Recommendation {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'hotel_id', type: 'bigint' })
  hotelId: string;

  @Column({ name: 'issue_cluster_id', type: 'bigint', nullable: true })
  issueClusterId: string | null;

  @Column({ name: 'insight_id', type: 'bigint', nullable: true })
  insightId: string | null;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ name: 'action_detail', type: 'text' })
  description: string;

  @Column({
    name: 'priority_level',
    type: 'varchar',
    length: 50,
    default: 'medium',
  })
  priorityLevel: string;

  @Column({
    name: 'expected_impact_score',
    type: 'numeric',
    precision: 6,
    scale: 4,
    default: 0,
  })
  impactScore: string;

  @Column({
    name: 'estimated_effort',
    type: 'varchar',
    length: 50,
    default: 'medium',
  })
  effortLevel: string;

  @Column({ name: 'owner_team', type: 'varchar', length: 100, nullable: true })
  ownerTeam: string | null;

  @Column({ type: 'varchar', length: 50, default: 'todo' })
  status: string;

  @Column({ name: 'due_date', type: 'date', nullable: true })
  dueDate: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
