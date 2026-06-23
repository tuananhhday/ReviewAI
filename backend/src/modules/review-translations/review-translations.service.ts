import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from '../../database/entities/review.entity';
import { ReviewTranslation } from '../../database/entities/review-translation.entity';

@Injectable()
export class ReviewTranslationsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,

    @InjectRepository(ReviewTranslation)
    private readonly translationRepository: Repository<ReviewTranslation>,
  ) {}

  detectLanguage(text: string): string {
    const normalized = text.toLowerCase();
    const vietnameseMarks =
      /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
    if (vietnameseMarks.test(text)) return 'vi';
    if (/\b(the|and|room|staff|hotel|breakfast|check-in)\b/.test(normalized))
      return 'en';
    return 'vi';
  }

  async translateReview(reviewId: string, targetLanguage = 'vi') {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId },
    });
    if (!review) throw new NotFoundException('Review not found');

    const sourceLanguage =
      review.language ?? this.detectLanguage(review.reviewText);
    review.language = sourceLanguage;

    let translatedText = review.reviewText;
    let translatedTitle = review.reviewTitle;

    if (sourceLanguage !== targetLanguage) {
      translatedText = `[${sourceLanguage}->${targetLanguage}] ${review.reviewText}`;
      translatedTitle = review.reviewTitle
        ? `[${sourceLanguage}->${targetLanguage}] ${review.reviewTitle}`
        : null;
    }

    await this.reviewRepository.save(review);

    let translation = await this.translationRepository.findOne({
      where: { reviewId, targetLanguage },
    });

    if (!translation) {
      translation = this.translationRepository.create({
        reviewId,
        sourceLanguage,
        targetLanguage,
        translatedTitle,
        translatedText,
        modelName: 'rule-based-mvp',
        confidenceScore:
          sourceLanguage === targetLanguage ? '1.0000' : '0.7000',
      });
    } else {
      translation.sourceLanguage = sourceLanguage;
      translation.translatedTitle = translatedTitle;
      translation.translatedText = translatedText;
      translation.modelName = 'rule-based-mvp';
      translation.confidenceScore =
        sourceLanguage === targetLanguage ? '1.0000' : '0.7000';
    }

    return this.translationRepository.save(translation);
  }

  async processHotel(hotelId: string, targetLanguage = 'vi') {
    const reviews = await this.reviewRepository.find({
      where: { hotelId },
      order: { id: 'ASC' },
    });
    const translations: ReviewTranslation[] = [];

    for (const review of reviews) {
      translations.push(await this.translateReview(review.id, targetLanguage));
    }

    return { hotelId, totalReviews: reviews.length, translations };
  }

  findByReview(reviewId: string) {
    return this.translationRepository.find({
      where: { reviewId },
      order: { id: 'DESC' },
    });
  }
}
