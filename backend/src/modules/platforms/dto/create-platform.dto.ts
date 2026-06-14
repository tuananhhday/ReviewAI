import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreatePlatformDto {
  @ApiProperty({ example: 'Google Maps' })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: 'https://maps.google.com', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  baseUrl?: string;

  @ApiProperty({ example: 'review_platform', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  platformType?: string;

  @ApiProperty({ example: '1.00', required: false })
  @IsOptional()
  @IsString()
  ratingScaleMin?: string;

  @ApiProperty({ example: '5.00', required: false })
  @IsOptional()
  @IsString()
  ratingScaleMax?: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
