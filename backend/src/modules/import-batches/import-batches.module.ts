import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ImportBatch } from '../../database/entities/import-batch.entity';
import { ImportBatchesController } from './import-batches.controller';
import { ImportBatchesService } from './import-batches.service';

@Module({
  imports: [TypeOrmModule.forFeature([ImportBatch])],
  controllers: [ImportBatchesController],
  providers: [ImportBatchesService],
  exports: [ImportBatchesService],
})
export class ImportBatchesModule {}
