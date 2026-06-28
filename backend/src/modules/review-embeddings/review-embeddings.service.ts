import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { toSql } from 'pgvector';
import { ReviewEmbedding } from '../../database/entities/review-embedding.entity';
import { Review } from '../../database/entities/review.entity';
import { AiClientService } from '../ai-client/ai-client.service';

type EmbeddingSearchHit = {
  reviewId: string;
  score: number;
  review: Review | null;
};

@Injectable()
export class ReviewEmbeddingsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(ReviewEmbedding)
    private readonly embeddingRepository: Repository<ReviewEmbedding>,
    private readonly aiClientService: AiClientService,
    private readonly dataSource: DataSource,
  ) {}

  async generateForReview(reviewId: string) {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId },
    });
    if (!review) throw new NotFoundException('Review not found');

    const text = review.reviewText ?? '';
    const { model, vectors } = await this.embed([text]);
    await this.upsertEmbedding(reviewId, model, vectors[0]);

    return { reviewId, embeddingModel: model, dimension: vectors[0].length };
  }

  async generateForHotel(hotelId: string) {
    const reviews = await this.reviewRepository.find({
      where: { hotelId },
      order: { id: 'ASC' },
    });

    if (reviews.length === 0) {
      return { hotelId, totalReviews: 0, embeddingModel: null, generated: 0 };
    }

    const existing = await this.embeddingRepository
      .createQueryBuilder('emb')
      .innerJoin('emb.review', 'review')
      .where('review.hotel_id = :hotelId', { hotelId })
      .select(['emb.reviewId', 'emb.embeddingModel'])
      .getMany();

    const embeddedReviewIds = new Set(existing.map((e) => String(e.reviewId)));

    const reviewsToEmbed = reviews.filter(
      (review) => !embeddedReviewIds.has(String(review.id)),
    );

    if (reviewsToEmbed.length === 0) {
      return {
        hotelId,
        totalReviews: reviews.length,
        embeddingModel: existing[0]?.embeddingModel ?? 'all-MiniLM-L6-v2',
        generated: 0,
      };
    }

    const { model, vectors } = await this.embed(
      reviewsToEmbed.map((review) => review.reviewText ?? ''),
    );

    let generated = 0;
    for (let i = 0; i < reviewsToEmbed.length; i += 1) {
      await this.upsertEmbedding(reviewsToEmbed[i].id, model, vectors[i]);
      generated += 1;
    }

    return {
      hotelId,
      totalReviews: reviews.length,
      embeddingModel: model,
      generated,
    };
  }

  async search(
    hotelId: string,
    query: string,
    limit = 10,
  ): Promise<EmbeddingSearchHit[]> {
    if (!query || query.trim().length === 0) return [];

    const { vectors } = await this.embed([query]);
    const queryVector = toSql(vectors[0]);

    const rows = await this.dataSource.query<
      Array<{ review_id: string; score: string }>
    >(
      `SELECT re.review_id AS review_id,
              1 - (re.embedding <=> $1::vector) AS score
         FROM review_embeddings re
         JOIN reviews r ON r.id = re.review_id
        WHERE r.hotel_id = $2
        ORDER BY re.embedding <=> $1::vector
        LIMIT $3`,
      [queryVector, hotelId, limit],
    );

    if (rows.length === 0) return [];

    const reviewIds = rows.map((row) => row.review_id);
    const reviews = await this.reviewRepository.find({
      where: { id: In(reviewIds) },
    });
    const reviewMap = new Map(
      reviews.map((review) => [String(review.id), review]),
    );

    return rows.map((row) => ({
      reviewId: row.review_id,
      score: Number(Number(row.score).toFixed(4)),
      review: reviewMap.get(String(row.review_id)) ?? null,
    }));
  }

  private async embed(texts: string[]) {
    const response = await this.aiClientService.embedTexts(texts);
    const model = this.normalizeModelName(response.model);
    return {
      model,
      dimension: response.dimension,
      vectors: response.embeddings,
    };
  }

  private normalizeModelName(model: string) {
    return (model || 'unknown').replace(/-fallback$/, '');
  }

  private async upsertEmbedding(
    reviewId: string,
    embeddingModel: string,
    vector: number[],
  ) {
    await this.dataSource.query(
      `INSERT INTO review_embeddings (review_id, embedding_model, embedding)
       VALUES ($1, $2, $3::vector)
       ON CONFLICT (review_id, embedding_model)
       DO UPDATE SET embedding = EXCLUDED.embedding, created_at = NOW()`,
      [reviewId, embeddingModel, toSql(vector)],
    );
  }
}
