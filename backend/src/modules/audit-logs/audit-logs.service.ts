import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../../database/entities/audit-log.entity';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  async create(dto: CreateAuditLogDto) {
    const log = this.auditLogRepository.create({
      userId: dto.userId ?? null,
      action: dto.action,
      entityType: dto.entityType ?? null,
      entityId: dto.entityId ?? null,
      oldValue: dto.oldValue ?? null,
      newValue: dto.newValue ?? null,
      ipAddress: dto.ipAddress ?? null,
      userAgent: dto.userAgent ?? null,
    });

    return this.auditLogRepository.save(log);
  }

  async findAll() {
    return this.auditLogRepository.find({
      order: {
        id: 'DESC',
      },
      take: 100,
    });
  }

  async findByEntity(entityType: string, entityId: string) {
    return this.auditLogRepository.find({
      where: {
        entityType,
        entityId,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async findByUser(userId: string) {
    return this.auditLogRepository.find({
      where: {
        userId,
      },
      order: {
        id: 'DESC',
      },
    });
  }
}
