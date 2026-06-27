import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('competitor_hotels')
export class CompetitorHotel {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'hotel_id', type: 'bigint' })
  hotelId: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  address: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  city: string | null;

  @Column({ type: 'varchar', length: 120, default: 'Vietnam' })
  country: string;

  @Column({ name: 'star_rating', type: 'smallint', nullable: true })
  starRating: number | null;

  @Column({
    name: 'profile_url',
    type: 'varchar',
    length: 1000,
    nullable: true,
  })
  profileUrl: string | null;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  /**
   * Optional FK to hotels.id — set when this competitor is also tracked
   * as a hotel in this system. Enables automatic competitor_score computation
   * from its reviews during pipeline execution.
   */
  @Column({ name: 'linked_hotel_id', type: 'bigint', nullable: true })
  linkedHotelId: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
