import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompetitorHotel } from '../../database/entities/competitor-hotel.entity';
import { CreateCompetitorDto } from './dto/create-competitor.dto';
import { UpdateCompetitorDto } from './dto/update-competitor.dto';

@Injectable()
export class CompetitorsService {
  constructor(
    @InjectRepository(CompetitorHotel)
    private readonly competitorRepository: Repository<CompetitorHotel>,
  ) {}

  async create(dto: CreateCompetitorDto) {
    const competitor = this.competitorRepository.create({
      hotelId: dto.hotelId,
      name: dto.competitorName,
      address: dto.address ?? null,
      city: dto.city ?? null,
      country: dto.country ?? 'Vietnam',
      starRating: dto.starRating ?? null,
      profileUrl: dto.profileUrl ?? dto.platformUrl ?? null,
      note: dto.note ?? null,
    });

    return this.competitorRepository.save(competitor);
  }

  async findByHotel(hotelId: string) {
    return this.competitorRepository.find({
      where: {
        hotelId,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const competitor = await this.competitorRepository.findOne({
      where: { id },
    });

    if (!competitor) {
      throw new NotFoundException('Competitor hotel not found');
    }

    return competitor;
  }

  async update(id: string, dto: UpdateCompetitorDto) {
    const competitor = await this.findOne(id);

    Object.assign(competitor, {
      hotelId: dto.hotelId ?? competitor.hotelId,
      name: dto.competitorName ?? dto.name ?? competitor.name,
      address: dto.address ?? competitor.address,
      city: dto.city ?? competitor.city,
      country: dto.country ?? competitor.country,
      starRating: dto.starRating ?? competitor.starRating,
      profileUrl: dto.profileUrl ?? dto.platformUrl ?? competitor.profileUrl,
      note: dto.note ?? competitor.note,
    });

    return this.competitorRepository.save(competitor);
  }

  async remove(id: string) {
    const competitor = await this.findOne(id);

    await this.competitorRepository.remove(competitor);

    return { deleted: true };
  }

  async getComparisonSummary(hotelId: string) {
    const competitors = await this.findByHotel(hotelId);

    if (competitors.length === 0) {
      return {
        hotelId,
        message: 'No competitors found for this hotel',
        competitors: [],
      };
    }

    return {
      hotelId,
      competitorCount: competitors.length,
      competitors,
    };
  }
}
