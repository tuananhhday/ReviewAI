import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Hotel } from './hotel.entity';
import { Platform } from './platform.entity';

@Entity('hotel_platform_accounts')
export class HotelPlatformAccount {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'hotel_id', type: 'bigint' })
  hotelId: string;

  @ManyToOne(() => Hotel, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'hotel_id' })
  hotel: Hotel;

  @Column({ name: 'platform_id', type: 'bigint' })
  platformId: string;

  @ManyToOne(() => Platform, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'platform_id' })
  platform: Platform;

  @Column({
    name: 'external_hotel_id',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  externalHotelId: string | null;

  @Column({
    name: 'profile_url',
    type: 'varchar',
    length: 1000,
    nullable: true,
  })
  profileUrl: string | null;

  @Column({ name: 'crawl_enabled', type: 'boolean', default: false })
  crawlEnabled: boolean;

  @Column({ name: 'last_crawled_at', type: 'timestamptz', nullable: true })
  lastCrawledAt: Date | null;

  @Column({ type: 'varchar', length: 50, default: 'active' })
  status: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
