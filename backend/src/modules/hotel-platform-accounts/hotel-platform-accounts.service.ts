import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HotelPlatformAccount } from '../../database/entities/hotel-platform-account.entity';

@Injectable()
export class HotelPlatformAccountsService {
  constructor(
    @InjectRepository(HotelPlatformAccount)
    private readonly repository: Repository<HotelPlatformAccount>,
  ) {}

  create(dto: Partial<HotelPlatformAccount>) {
    return this.repository.save(
      this.repository.create({
        hotelId: dto.hotelId,
        platformId: dto.platformId,
        externalHotelId: dto.externalHotelId ?? null,
        profileUrl: dto.profileUrl ?? null,
        crawlEnabled: dto.crawlEnabled ?? false,
        lastCrawledAt: dto.lastCrawledAt ?? null,
        status: dto.status ?? 'active',
      }),
    );
  }

  findByHotel(hotelId: string) {
    return this.repository.find({
      where: { hotelId },
      relations: { platform: true },
      order: { id: 'DESC' },
    });
  }

  findAll() {
    return this.repository.find({
      relations: { hotel: true, platform: true },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: string) {
    const account = await this.repository.findOne({
      where: { id },
      relations: { hotel: true, platform: true },
    });

    if (!account)
      throw new NotFoundException('Hotel platform account not found');
    return account;
  }

  async update(id: string, dto: Partial<HotelPlatformAccount>) {
    const account = await this.findOne(id);
    Object.assign(account, dto);
    return this.repository.save(account);
  }

  async remove(id: string) {
    const account = await this.findOne(id);
    await this.repository.remove(account);
    return { deleted: true };
  }
}
