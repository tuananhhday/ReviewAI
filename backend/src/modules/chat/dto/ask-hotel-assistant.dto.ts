import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ChatFiltersDto {
  @IsOptional()
  @IsString()
  platform?: string;

  @IsOptional()
  @IsString()
  aspect?: string;

  @IsOptional()
  @IsIn(['positive', 'negative', 'neutral'])
  sentiment?: 'positive' | 'negative' | 'neutral';

  @IsOptional()
  @IsString()
  fromDate?: string;

  @IsOptional()
  @IsString()
  toDate?: string;

  @IsOptional()
  @IsNumber()
  ratingLt?: number;

  @IsOptional()
  @IsNumber()
  ratingGt?: number;
}

export class ChatOptionsDto {
  @IsOptional()
  @IsBoolean()
  includeEvidence?: boolean;

  @IsOptional()
  @IsBoolean()
  returnAgentTrace?: boolean;

  @IsOptional()
  @IsBoolean()
  stream?: boolean;
}

export class AskHotelAssistantDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(2000)
  question: string;

  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsOptional()
  @IsString()
  session_id?: string;

  @IsOptional()
  @IsIn([
    'auto',
    'rag',
    'data',
    'insight',
    'recommendation',
    'reply',
    'competitor',
  ])
  mode?:
    | 'auto'
    | 'rag'
    | 'data'
    | 'insight'
    | 'recommendation'
    | 'reply'
    | 'competitor';

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ChatFiltersDto)
  filters?: ChatFiltersDto;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ChatOptionsDto)
  options?: ChatOptionsDto;
}
