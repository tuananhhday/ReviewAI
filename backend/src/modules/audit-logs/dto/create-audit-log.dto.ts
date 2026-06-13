import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateAuditLogDto {
  @ApiProperty({ example: '1', required: false })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty({ example: 'UPDATE_ISSUE_STATUS' })
  @IsNotEmpty()
  @IsString()
  action: string;

  @ApiProperty({ example: 'issue_cluster', required: false })
  @IsOptional()
  @IsString()
  entityType?: string;

  @ApiProperty({ example: '1', required: false })
  @IsOptional()
  @IsString()
  entityId?: string;

  @ApiProperty({ example: { status: 'open' }, required: false })
  @IsOptional()
  @IsObject()
  oldValue?: Record<string, any>;

  @ApiProperty({ example: { status: 'resolved' }, required: false })
  @IsOptional()
  @IsObject()
  newValue?: Record<string, any>;

  @ApiProperty({ example: '127.0.0.1', required: false })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiProperty({ example: 'Mozilla/5.0', required: false })
  @IsOptional()
  @IsString()
  userAgent?: string;
}
