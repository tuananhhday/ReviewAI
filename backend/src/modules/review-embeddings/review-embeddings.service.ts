import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReviewEmbedding } from '../../database/entities/review-embedding.entity';
import { Review } from '../../database/entities/review.entity';

@Injectable()
export class ReviewEmbeddingsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(ReviewEmbedding)
    private readonly embeddingRepository: Repository<ReviewEmbedding>,
  ) {}

  async generateForReview(reviewId: string) {
    const review = await this.reviewRepository.findOne({ where: { id: reviewId } });
    if (!review) throw new NotFoundException('Review not found');

    const embeddingModel = 'keyword-hash-mvp';
    const embeddingJson = this.toEmbedding(review.reviewText);
    let embedding = await this.embeddingRepository.findOne({ where: { reviewId, embeddingModel } });

    if (!embedding) {
      embedding = this.embeddingRepository.create({ reviewId, embeddingModel, embeddingJson });
    } else {
      embedding.embeddingJson = embeddingJson;
    }

    return this.embeddingRepository.save(embedding);
  }

  async generateForHotel(hotelId: string) {
    const reviews = await this.reviewRepository.find({ where: { hotelId }, order: { id: 'ASC' } });
    const embeddings: ReviewEmbedding[] = [];
    for (const review of reviews) embeddings.push(await this.generateForReview(review.id));
    return { hotelId, totalReviews: reviews.length, embeddings };
  }

  async search(hotelId: string, query: string) {
    const queryEmbedding = this.toEmbedding(query);
    const embeddings = await this.embeddingRepository.find({
      relations: { review: true },
      where: { review: { hotelId } },
    });

    return embeddings
      .map((item) => ({
        reviewId: item.reviewId,
        score: this.cosine(queryEmbedding, item.embeddingJson),
        review: item.review,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }

  private toEmbedding(text: string) {
    const buckets = new Array(16).fill(0);
    for (const token of text.toLowerCase().split(/\W+/).filter(Boolean)) {
      let hash = 0;
      for (const char of token) hash = (hash * 31 + char.charCodeAt(0)) % buckets.length;
      buckets[hash] += 1;
    }
    return buckets;
  }

  private cosine(a: number[], b: number[]) {
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * (b[i] ?? 0);
      normA += a[i] * a[i];
      normB += (b[i] ?? 0) * (b[i] ?? 0);
    }
    if (!normA || !normB) return 0;
    return Number((dot / Math.sqrt(normA * normB)).toFixed(4));
  }
}
