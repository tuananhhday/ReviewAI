import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('platforms')
export class Platform {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'base_url', type: 'varchar', length: 500, nullable: true })
  baseUrl: string | null;

  @Column({
    name: 'platform_type',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  platformType: string | null;

  @Column({
    name: 'rating_scale_min',
    type: 'decimal',
    precision: 4,
    scale: 2,
    nullable: true,
  })
  ratingScaleMin: string | null;

  @Column({
    name: 'rating_scale_max',
    type: 'decimal',
    precision: 4,
    scale: 2,
    nullable: true,
  })
  ratingScaleMax: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
