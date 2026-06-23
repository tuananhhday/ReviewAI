import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { CompetitorComparison } from '../../database/entities/competitor-comparison.entity';
import { CompetitorHotel } from '../../database/entities/competitor-hotel.entity';
import { Review } from '../../database/entities/review.entity';

@Injectable()
export class CompetitorComparisonsService {
  constructor(
    @InjectRepository(CompetitorComparison)
    private readonly comparisonRepository: Repository<CompetitorComparison>,
    @InjectRepository(CompetitorHotel)
    private readonly competitorRepository: Repository<CompetitorHotel>,
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
  ) {}

  async generateForHotel(hotelId: string) {
    const competitors = await this.competitorRepository.find({
      where: { hotelId },
    });
    const hotelAvg = await this.getHotelAverageRating(hotelId);
    const hotelCount = await this.reviewRepository.count({
      where: { hotelId },
    });
    const today = new Date().toISOString().slice(0, 10);
    const comparisons: CompetitorComparison[] = [];

    for (const competitor of competitors) {
      let comparison = await this.comparisonRepository.findOne({
        where: {
          hotelId,
          competitorHotelId: competitor.id,
          aspectId: IsNull(),
          metricName: 'avg_rating',
          comparisonDate: today,
        },
      });

      const payload = {
        hotelId,
        competitorHotelId: competitor.id,
        aspectId: null,
        metricName: 'avg_rating',
        hotelScore: hotelAvg.toFixed(4),
        competitorScore: null,
        scoreGap: null,
        sampleSizeHotel: hotelCount,
        sampleSizeCompetitor: 0,
        comparisonDate: today,
      };

      comparison = comparison
        ? Object.assign(comparison, payload)
        : this.comparisonRepository.create(payload);
      comparisons.push(await this.comparisonRepository.save(comparison));
    }

    return { hotelId, competitorCount: competitors.length, comparisons };
  }

  private async getHotelAverageRating(hotelId: string) {
    const row = await this.reviewRepository
      .createQueryBuilder('review')
      .select('AVG(CAST(review.normalized_rating AS DECIMAL))', 'avgRating')
      .where('review.hotel_id = :hotelId', { hotelId })
      .getRawOne<{ avgRating: string | null }>();
    return row?.avgRating ? Number(row.avgRating) : 0;
  }

  findByHotel(hotelId: string) {
    return this.comparisonRepository.find({
      where: { hotelId },
      relations: { competitorHotel: true },
      order: { comparisonDate: 'DESC', id: 'DESC' },
    });
  }
}
