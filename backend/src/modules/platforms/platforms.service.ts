import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Platform } from '../../database/entities/platform.entity';
import { CreatePlatformDto } from './dto/create-platform.dto';
import { UpdatePlatformDto } from './dto/update-platform.dto';

@Injectable()
export class PlatformsService {
  constructor(
    @InjectRepository(Platform)
    private readonly platformRepository: Repository<Platform>,
  ) {}

  async create(dto: CreatePlatformDto): Promise<Platform> {
    const platform = this.platformRepository.create({
      name: dto.name,
      baseUrl: dto.baseUrl ?? null,
      platformType: dto.platformType ?? null,
      ratingScaleMin: dto.ratingScaleMin ?? null,
      ratingScaleMax: dto.ratingScaleMax ?? null,
      isActive: dto.isActive ?? true,
    });

    return this.platformRepository.save(platform);
  }

  async findAll(): Promise<Platform[]> {
    return this.platformRepository.find({
      order: {
        id: 'DESC',
      },
    });
  }

  async findOne(id: string): Promise<Platform> {
    const platform = await this.platformRepository.findOne({
      where: { id },
    });

    if (!platform) {
      throw new NotFoundException('Platform not found');
    }

    return platform;
  }

  async update(id: string, dto: UpdatePlatformDto): Promise<Platform> {
    const platform = await this.findOne(id);

    Object.assign(platform, {
      name: dto.name ?? platform.name,
      baseUrl: dto.baseUrl ?? platform.baseUrl,
      platformType: dto.platformType ?? platform.platformType,
      ratingScaleMin: dto.ratingScaleMin ?? platform.ratingScaleMin,
      ratingScaleMax: dto.ratingScaleMax ?? platform.ratingScaleMax,
      isActive: dto.isActive ?? platform.isActive,
    });

    return this.platformRepository.save(platform);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const platform = await this.findOne(id);

    await this.platformRepository.remove(platform);

    return { deleted: true };
  }
}
