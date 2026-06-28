import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Review } from '../../database/entities/review.entity';
import { TrendMetric } from '../../database/entities/trend-metric.entity';

@Injectable()
export class TrendMetricsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(TrendMetric)
    private readonly trendRepository: Repository<TrendMetric>,
  ) {}

  async generateForHotel(hotelId: string) {
    const rows = await this.reviewRepository
      .createQueryBuilder('review')
      .select("TO_CHAR(review.review_date, 'YYYY-MM-DD')", 'date')
      .addSelect('COUNT(review.id)', 'reviewCount')
      .addSelect('AVG(CAST(review.normalized_rating AS DECIMAL))', 'avgRating')
      .where('review.hotel_id = :hotelId', { hotelId })
      .andWhere('review.review_date IS NOT NULL')
      .groupBy("TO_CHAR(review.review_date, 'YYYY-MM-DD')")
      .orderBy("TO_CHAR(review.review_date, 'YYYY-MM-DD')", 'ASC')
      .getRawMany<{
        date: string;
        reviewCount: string;
        avgRating: string | null;
      }>();

    const existing = await this.trendRepository.find({
      where: {
        hotelId,
        aspectId: IsNull(),
        periodType: 'daily',
      },
    });

    const existingMap = new Map<string, TrendMetric>();
    for (const item of existing) {
      existingMap.set(`${item.metricName}_${item.periodStart}`, item);
    }

    const metricsToSave: TrendMetric[] = [];

    for (const row of rows) {
      const date = row.date;

      const countKey = `review_count_${date}`;
      let countMetric = existingMap.get(countKey);
      if (countMetric) {
        countMetric.metricValue = String(row.reviewCount);
      } else {
        countMetric = this.trendRepository.create({
          hotelId,
          aspectId: null,
          metricName: 'review_count',
          metricValue: String(row.reviewCount),
          periodType: 'daily',
          periodStart: date,
          periodEnd: date,
        });
      }
      metricsToSave.push(countMetric);

      const ratingKey = `avg_rating_${date}`;
      let ratingMetric = existingMap.get(ratingKey);
      const ratingVal = row.avgRating ?? '0';
      if (ratingMetric) {
        ratingMetric.metricValue = ratingVal;
      } else {
        ratingMetric = this.trendRepository.create({
          hotelId,
          aspectId: null,
          metricName: 'avg_rating',
          metricValue: ratingVal,
          periodType: 'daily',
          periodStart: date,
          periodEnd: date,
        });
      }
      metricsToSave.push(ratingMetric);
    }

    let savedMetrics: TrendMetric[] = [];
    if (metricsToSave.length > 0) {
      savedMetrics = await this.trendRepository.save(metricsToSave);
    }

    return { hotelId, sourceDays: rows.length, metrics: savedMetrics };
  }

  private async upsertMetric(
    hotelId: string,
    metricName: string,
    metricValue: string,
    date: string,
  ) {
    let metric = await this.trendRepository.findOne({
      where: {
        hotelId,
        aspectId: IsNull(),
        metricName,
        periodType: 'daily',
        periodStart: date,
        periodEnd: date,
      },
    });

    if (!metric) {
      metric = this.trendRepository.create({
        hotelId,
        aspectId: null,
        metricName,
        metricValue,
        periodType: 'daily',
        periodStart: date,
        periodEnd: date,
      });
    } else {
      metric.metricValue = metricValue;
    }

    return this.trendRepository.save(metric);
  }

  findByHotel(hotelId: string) {
    return this.trendRepository.find({
      where: { hotelId },
      order: { periodStart: 'ASC', metricName: 'ASC' },
    });
  }
}
