import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from '../../database/entities/review.entity';
import { ImportBatch } from '../../database/entities/import-batch.entity';
import { UploadsController } from './uploads.controller';
import { UploadsService } from './uploads.service';

@Module({
  imports: [TypeOrmModule.forFeature([Review, ImportBatch])],
  controllers: [UploadsController],
  providers: [UploadsService],
})
export class UploadsModule {}
