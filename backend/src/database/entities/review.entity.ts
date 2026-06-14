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

@Entity('reviews')
export class Review {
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

  @Column({ name: 'import_batch_id', type: 'bigint', nullable: true })
  importBatchId: string | null;

  @Column({
    name: 'external_review_id',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  externalReviewId: string | null;

  @Column({ name: 'author_name', type: 'varchar', length: 255, nullable: true })
  authorName: string | null;

  @Column({
    name: 'author_profile_url',
    type: 'varchar',
    length: 1000,
    nullable: true,
  })
  authorProfileUrl: string | null;

  @Column({
    name: 'original_rating',
    type: 'decimal',
    precision: 4,
    scale: 2,
    nullable: true,
  })
  originalRating: string | null;

  @Column({
    name: 'normalized_rating',
    type: 'decimal',
    precision: 4,
    scale: 2,
    nullable: true,
  })
  normalizedRating: string | null;

  @Column({
    name: 'rating_scale_min',
    type: 'decimal',
    precision: 4,
    scale: 2,
    default: 1.0,
  })
  ratingScaleMin: string;

  @Column({
    name: 'rating_scale_max',
    type: 'decimal',
    precision: 4,
    scale: 2,
    default: 5.0,
  })
  ratingScaleMax: string;

  @Column({
    name: 'review_title',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  reviewTitle: string | null;

  @Column({ name: 'review_text', type: 'text' })
  reviewText: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  language: string | null;

  @Column({
    name: 'detected_language_confidence',
    type: 'numeric',
    precision: 5,
    scale: 4,
    nullable: true,
  })
  detectedLanguageConfidence: string | null;

  @Column({
    name: 'traveler_type',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  travelerType: string | null;

  @Column({ name: 'room_type', type: 'varchar', length: 255, nullable: true })
  roomType: string | null;

  @Column({ name: 'stay_date', type: 'date', nullable: true })
  stayDate: string | null;

  @Column({ name: 'review_date', type: 'date', nullable: true })
  reviewDate: string | null;

  @Column({ name: 'source_url', type: 'varchar', length: 1000, nullable: true })
  sourceUrl: string | null;

  @Column({ name: 'raw_payload', type: 'jsonb', nullable: true })
  rawPayload: Record<string, any> | null;

  @Column({
    name: 'processing_status',
    type: 'varchar',
    length: 50,
    default: 'imported',
  })
  processingStatus: string;

  @Column({ name: 'is_duplicate', type: 'boolean', default: false })
  isDuplicate: boolean;

  @Column({ name: 'duplicate_of_review_id', type: 'bigint', nullable: true })
  duplicateOfReviewId: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
