import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { CompetitorComparison } from '../../database/entities/competitor-comparison.entity';
import { CompetitorHotel } from '../../database/entities/competitor-hotel.entity';
import { Hotel } from '../../database/entities/hotel.entity';
import { Review } from '../../database/entities/review.entity';

@Injectable()
export class CompetitorComparisonsService {
  private readonly logger = new Logger(CompetitorComparisonsService.name);

  constructor(
    @InjectRepository(CompetitorComparison)
    private readonly comparisonRepository: Repository<CompetitorComparison>,
    @InjectRepository(CompetitorHotel)
    private readonly competitorRepository: Repository<CompetitorHotel>,
    @InjectRepository(Hotel)
    private readonly hotelRepository: Repository<Hotel>,
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
  ) {}

  /**
   * Maximum number of competitors to auto-register per hotel.
   * Prevents bloating competitor_hotels with hundreds of entries in dense cities.
   */
  private static readonly MAX_AUTO_COMPETITORS = 20;

  /**
   * Step 1: Auto-sync competitor_hotels from hotels table.
   *
   * Scans other hotels in the system (same city, capped at MAX_AUTO_COMPETITORS)
   * and registers them as competitors for `hotelId` if not already present.
   * Existing manually-created entries (no linked_hotel_id) are left untouched.
   */
  async syncCompetitorsFromHotels(hotelId: string): Promise<{
    added: number;
    skipped: number;
    total: number;
  }> {
    const ownerHotel = await this.hotelRepository.findOne({
      where: { id: hotelId },
    });
    if (!ownerHotel) {
      this.logger.warn(`syncCompetitorsFromHotels: hotel ${hotelId} not found`);
      return { added: 0, skipped: 0, total: 0 };
    }

    // Find other hotels — prefer same city, fall back to all if no city set
    const query = this.hotelRepository
      .createQueryBuilder('h')
      .where('h.id != :hotelId', { hotelId })
      .take(CompetitorComparisonsService.MAX_AUTO_COMPETITORS * 3); // fetch extra to allow for skips

    if (ownerHotel.city) {
      query.andWhere('h.city = :city', { city: ownerHotel.city });
    }

    const otherHotels = await query.getMany();

    if (otherHotels.length === 0) {
      this.logger.log(
        `syncCompetitorsFromHotels: no other hotels found for hotel ${hotelId}`,
      );
      return { added: 0, skipped: 0, total: 0 };
    }

    // Get the set of linked_hotel_ids already registered
    const existingLinked = await this.competitorRepository.find({
      where: { hotelId, linkedHotelId: Not(IsNull()) },
      select: { linkedHotelId: true },
    });
    const existingLinkedIds = new Set(
      existingLinked.map((c) => String(c.linkedHotelId)),
    );

    // Count existing auto-registered competitors to respect the cap
    const existingAutoCount = existingLinked.length;
    const remainingSlots =
      CompetitorComparisonsService.MAX_AUTO_COMPETITORS - existingAutoCount;

    let added = 0;
    let skipped = 0;

    for (const other of otherHotels) {
      if (added >= remainingSlots) break;

      if (existingLinkedIds.has(String(other.id))) {
        skipped++;
        continue;
      }

      const entry = this.competitorRepository.create({
        hotelId,
        linkedHotelId: String(other.id),
        name: other.name,
        address: other.address ?? null,
        city: other.city ?? null,
        country: other.country ?? 'Vietnam',
        starRating: other.starRating ?? null,
        note: 'Auto-synced from in-system hotel data',
      });

      await this.competitorRepository.save(entry);
      added++;
      this.logger.log(
        `syncCompetitorsFromHotels: registered "${other.name}" (id=${other.id}) as competitor for hotel ${hotelId}`,
      );
    }

    return { added, skipped, total: otherHotels.length };
  }

  /**
   * Step 2: Generate / refresh competitor_comparisons rows for `hotelId`.
   *
   * For each competitor in competitor_hotels:
   *  - If linked_hotel_id is set → fetch real avg rating from reviews table
   *  - Otherwise → competitor_score stays null (external hotel with no data)
   */
  async generateForHotel(hotelId: string) {
    // First auto-sync any in-system competitors not yet registered
    const syncResult = await this.syncCompetitorsFromHotels(hotelId);
    this.logger.log(
      `generateForHotel: sync result for hotel ${hotelId}: added=${syncResult.added}, skipped=${syncResult.skipped}`,
    );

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
      // Compute real competitor score if linked to an in-system hotel
      let competitorAvg: number | null = null;
      let competitorCount = 0;

      if (competitor.linkedHotelId) {
        const compAvgResult = await this.getHotelAverageRating(
          competitor.linkedHotelId,
        );
        const compCount = await this.reviewRepository.count({
          where: { hotelId: competitor.linkedHotelId },
        });
        if (compCount > 0) {
          competitorAvg = compAvgResult;
          competitorCount = compCount;
        }
      }

      const scoreGap =
        competitorAvg !== null
          ? parseFloat((hotelAvg - competitorAvg).toFixed(4))
          : null;

      // Upsert: find existing or create new row for today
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
        competitorScore:
          competitorAvg !== null ? competitorAvg.toFixed(4) : null,
        scoreGap: scoreGap !== null ? String(scoreGap) : null,
        sampleSizeHotel: hotelCount,
        sampleSizeCompetitor: competitorCount,
        comparisonDate: today,
      };

      comparison = comparison
        ? Object.assign(comparison, payload)
        : this.comparisonRepository.create(payload);

      comparisons.push(await this.comparisonRepository.save(comparison));

      this.logger.log(
        `generateForHotel: hotel=${hotelId} vs "${competitor.name}" → ` +
          `our=${hotelAvg.toFixed(2)}, theirs=${competitorAvg?.toFixed(2) ?? 'N/A'}, gap=${scoreGap ?? 'N/A'}`,
      );
    }

    return {
      hotelId,
      competitorCount: competitors.length,
      syncResult,
      comparisons,
    };
  }

  private async getHotelAverageRating(hotelId: string): Promise<number> {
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
