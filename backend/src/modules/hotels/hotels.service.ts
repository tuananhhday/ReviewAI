import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hotel } from '../../database/entities/hotel.entity';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';

@Injectable()
export class HotelsService {
  constructor(
    @InjectRepository(Hotel)
    private readonly hotelRepository: Repository<Hotel>,
  ) {}

  async create(dto: CreateHotelDto): Promise<Hotel> {
    const hotel = this.hotelRepository.create({
      organizationId: dto.organizationId,
      name: dto.name,
      address: dto.address ?? null,
      city: dto.city ?? null,
      country: dto.country ?? null,
      starRating: dto.starRating ?? null,
      description: dto.description ?? null,
      status: dto.status ?? 'active',
    });

    return this.hotelRepository.save(hotel);
  }

  async findAll(): Promise<Hotel[]> {
    return this.hotelRepository.find({
      relations: {
        organization: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async findOne(id: string): Promise<Hotel> {
    const hotel = await this.hotelRepository.findOne({
      where: { id },
      relations: {
        organization: true,
      },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    return hotel;
  }

  async update(id: string, dto: UpdateHotelDto): Promise<Hotel> {
    const hotel = await this.findOne(id);

    Object.assign(hotel, {
      organizationId: dto.organizationId ?? hotel.organizationId,
      name: dto.name ?? hotel.name,
      address: dto.address ?? hotel.address,
      city: dto.city ?? hotel.city,
      country: dto.country ?? hotel.country,
      starRating: dto.starRating ?? hotel.starRating,
      description: dto.description ?? hotel.description,
      status: dto.status ?? hotel.status,
    });

    return this.hotelRepository.save(hotel);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const hotel = await this.findOne(id);

    await this.hotelRepository.remove(hotel);

    return { deleted: true };
  }
}
