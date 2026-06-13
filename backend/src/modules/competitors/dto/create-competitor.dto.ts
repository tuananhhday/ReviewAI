import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateCompetitorDto {
  @ApiProperty({ example: '1' })
  @IsNotEmpty()
  @IsString()
  hotelId: string;

  @ApiProperty({ example: 'Competitor Resort Nha Trang' })
  @IsNotEmpty()
  @IsString()
  competitorName: string;

  @ApiProperty({ example: 'Competitor Resort Nha Trang', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: 'Tran Phu Street', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ example: 'Nha Trang', required: false })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ example: 'Vietnam', required: false })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({ example: 5, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  starRating?: number;

  @ApiProperty({ example: 'Booking.com', required: false })
  @IsOptional()
  @IsString()
  platformName?: string;

  @ApiProperty({
    example: 'https://www.booking.com/hotel/example',
    required: false,
  })
  @IsOptional()
  @IsString()
  platformUrl?: string;

  @ApiProperty({
    example: 'https://www.booking.com/hotel/example',
    required: false,
  })
  @IsOptional()
  @IsString()
  profileUrl?: string;

  @ApiProperty({ example: 'Main city-center competitor', required: false })
  @IsOptional()
  @IsString()
  note?: string;
}
