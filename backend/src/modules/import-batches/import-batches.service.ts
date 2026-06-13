import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ImportBatch } from '../../database/entities/import-batch.entity';

@Injectable()
export class ImportBatchesService {
  constructor(
    @InjectRepository(ImportBatch)
    private readonly repository: Repository<ImportBatch>,
  ) {}

  create(dto: Partial<ImportBatch>) {
    return this.repository.save(
      this.repository.create({
        hotelId: dto.hotelId,
        platformId: dto.platformId ?? null,
        importType: dto.importType ?? 'json',
        fileName: dto.fileName ?? null,
        totalRows: dto.totalRows ?? 0,
        successRows: dto.successRows ?? 0,
        failedRows: dto.failedRows ?? 0,
        status: dto.status ?? 'pending',
        errorMessage: dto.errorMessage ?? null,
        createdBy: dto.createdBy ?? null,
        finishedAt: dto.finishedAt ?? null,
      }),
    );
  }

  findByHotel(hotelId: string) {
    return this.repository.find({ where: { hotelId }, order: { id: 'DESC' } });
  }

  findAll() {
    return this.repository.find({ order: { id: 'DESC' } });
  }

  async findOne(id: string) {
    const batch = await this.repository.findOne({ where: { id } });
    if (!batch) throw new NotFoundException('Import batch not found');
    return batch;
  }
}
