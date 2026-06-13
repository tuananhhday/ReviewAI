import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateOrganizationDto {
  @ApiProperty({
    example: 'AI20K Hotel Group',
    description: 'Tên tổ chức / công ty quản lý khách sạn',
  })
  @IsString()
  @MaxLength(255)
  name: string;

  @ApiProperty({
    example: 'free',
    required: false,
    description: 'Gói sử dụng: free, pro, enterprise',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  plan?: string;

  @ApiProperty({
    example: 'active',
    required: false,
    description: 'Trạng thái tổ chức',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  status?: string;
}
