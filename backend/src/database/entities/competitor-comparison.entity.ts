import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Aspect } from './aspect.entity';
import { CompetitorHotel } from './competitor-hotel.entity';
import { Hotel } from './hotel.entity';

@Entity('competitor_comparisons')
export class CompetitorComparison {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'hotel_id', type: 'bigint' })
  hotelId: string;

  @ManyToOne(() => Hotel, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'hotel_id' })
  hotel: Hotel;

  @Column({ name: 'competitor_hotel_id', type: 'bigint' })
  competitorHotelId: string;

  @ManyToOne(() => CompetitorHotel, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'competitor_hotel_id' })
  competitorHotel: CompetitorHotel;

  @Column({ name: 'aspect_id', type: 'bigint', nullable: true })
  aspectId: string | null;

  @ManyToOne(() => Aspect, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'aspect_id' })
  aspect: Aspect | null;

  @Column({
    name: 'metric_name',
    type: 'varchar',
    length: 100,
    default: 'sentiment_score',
  })
  metricName: string;

  @Column({
    name: 'hotel_score',
    type: 'numeric',
    precision: 10,
    scale: 4,
    nullable: true,
  })
  hotelScore: string | null;

  @Column({
    name: 'competitor_score',
    type: 'numeric',
    precision: 10,
    scale: 4,
    nullable: true,
  })
  competitorScore: string | null;

  @Column({
    name: 'score_gap',
    type: 'numeric',
    precision: 10,
    scale: 4,
    nullable: true,
  })
  scoreGap: string | null;

  @Column({ name: 'sample_size_hotel', type: 'int', default: 0 })
  sampleSizeHotel: number;

  @Column({ name: 'sample_size_competitor', type: 'int', default: 0 })
  sampleSizeCompetitor: number;

  @Column({ name: 'comparison_date', type: 'date' })
  comparisonDate: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
