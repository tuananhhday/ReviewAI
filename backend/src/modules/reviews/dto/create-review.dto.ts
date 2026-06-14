import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({ example: '1' })
  @IsNotEmpty()
  @IsString()
  hotelId: string;

  @ApiProperty({ example: '1' })
  @IsNotEmpty()
  @IsString()
  platformId: string;

  @ApiProperty({ example: 'google-review-001', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  externalReviewId?: string;

  @ApiProperty({ example: 'Nguyen Van A', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  authorName?: string;

  @ApiProperty({ example: 'https://example.com/user/a', required: false })
  @IsOptional()
  @IsString()
  authorProfileUrl?: string;

  @ApiProperty({ example: '4.00', required: false })
  @IsOptional()
  @IsString()
  originalRating?: string;

  @ApiProperty({ example: '8.00', required: false })
  @IsOptional()
  @IsString()
  normalizedRating?: string;

  @ApiProperty({ example: '1.00', required: false })
  @IsOptional()
  @IsString()
  ratingScaleMin?: string;

  @ApiProperty({ example: '5.00', required: false })
  @IsOptional()
  @IsString()
  ratingScaleMax?: string;

  @ApiProperty({ example: 'Dịch vụ tốt', required: false })
  @IsOptional()
  @IsString()
  reviewTitle?: string;

  @ApiProperty({
    example: 'Khách sạn sạch, nhân viên thân thiện nhưng check-in hơi chậm.',
  })
  @IsNotEmpty()
  @IsString()
  reviewText: string;

  @ApiProperty({ example: 'vi', required: false })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiProperty({ example: 'family', required: false })
  @IsOptional()
  @IsString()
  travelerType?: string;

  @ApiProperty({ example: 'Deluxe Room', required: false })
  @IsOptional()
  @IsString()
  roomType?: string;

  @ApiProperty({ example: '2026-06-10', required: false })
  @IsOptional()
  @IsDateString()
  stayDate?: string;

  @ApiProperty({ example: '2026-06-13', required: false })
  @IsOptional()
  @IsDateString()
  reviewDate?: string;

  @ApiProperty({
    example: 'https://maps.google.com/review/001',
    required: false,
  })
  @IsOptional()
  @IsString()
  sourceUrl?: string;

  @ApiProperty({ example: { source: 'manual_import' }, required: false })
  @IsOptional()
  @IsObject()
  rawPayload?: Record<string, any>;

  @ApiProperty({ example: 'imported', required: false })
  @IsOptional()
  @IsString()
  processingStatus?: string;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  isDuplicate?: boolean;
}
