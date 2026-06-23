import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Aspect } from './aspect.entity';
import { Hotel } from './hotel.entity';

@Entity('trend_metrics')
export class TrendMetric {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'hotel_id', type: 'bigint' })
  hotelId: string;

  @ManyToOne(() => Hotel, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'hotel_id' })
  hotel: Hotel;

  @Column({ name: 'aspect_id', type: 'bigint', nullable: true })
  aspectId: string | null;

  @ManyToOne(() => Aspect, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'aspect_id' })
  aspect: Aspect | null;

  @Column({ name: 'metric_name', type: 'varchar', length: 100 })
  metricName: string;

  @Column({ name: 'metric_value', type: 'numeric', precision: 10, scale: 4 })
  metricValue: string;

  @Column({
    name: 'period_type',
    type: 'varchar',
    length: 50,
    default: 'daily',
  })
  periodType: string;

  @Column({ name: 'period_start', type: 'date' })
  periodStart: string;

  @Column({ name: 'period_end', type: 'date' })
  periodEnd: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
