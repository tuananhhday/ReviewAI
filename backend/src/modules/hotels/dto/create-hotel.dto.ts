import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateHotelDto {
  @ApiProperty({ example: '1' })
  @IsNotEmpty()
  @IsString()
  organizationId: string;

  @ApiProperty({ example: 'Vinpearl Resort Nha Trang' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 'Đảo Hòn Tre, Nha Trang', required: false })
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
  @Min(1)
  @Max(5)
  starRating?: number;

  @ApiProperty({ example: 'Khu nghỉ dưỡng cao cấp ven biển', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'active', required: false })
  @IsOptional()
  @IsString()
  status?: string;
}
