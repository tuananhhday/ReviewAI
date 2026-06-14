import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from '../../database/entities/review.entity';
import { ReviewResponse } from '../../database/entities/review-response.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,

    @InjectRepository(ReviewResponse)
    private readonly reviewResponseRepository: Repository<ReviewResponse>,
  ) {}

  async create(dto: CreateReviewDto): Promise<Review> {
    try {
      const review = this.reviewRepository.create({
        hotelId: dto.hotelId,
        platformId: dto.platformId,
        externalReviewId: dto.externalReviewId ?? null,
        authorName: dto.authorName ?? null,
        authorProfileUrl: dto.authorProfileUrl ?? null,
        originalRating: dto.originalRating ?? null,
        normalizedRating: dto.normalizedRating ?? null,
        ratingScaleMin: dto.ratingScaleMin ?? '1.00',
        ratingScaleMax: dto.ratingScaleMax ?? '5.00',
        reviewTitle: dto.reviewTitle ?? null,
        reviewText: dto.reviewText,
        language: dto.language ?? null,
        travelerType: dto.travelerType ?? null,
        roomType: dto.roomType ?? null,
        stayDate: dto.stayDate ?? null,
        reviewDate: dto.reviewDate ?? null,
        sourceUrl: dto.sourceUrl ?? null,
        rawPayload: dto.rawPayload ?? null,
        processingStatus: dto.processingStatus ?? 'imported',
        isDuplicate: dto.isDuplicate ?? false,
        duplicateOfReviewId: null,
      });

      return await this.reviewRepository.save(review);
    } catch (error) {
      const dbError = error as { code?: string };

      if (dbError.code === '23505') {
        throw new ConflictException('Review already exists on this platform');
      }

      if (dbError.code === '23503') {
        throw new BadRequestException('hotelId or platformId does not exist');
      }

      throw error;
    }
  }

  async findAll(): Promise<Review[]> {
    return this.reviewRepository.find({
      relations: {
        hotel: true,
        platform: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async findOne(id: string): Promise<Review> {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: {
        hotel: true,
        platform: true,
      },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  async findByHotel(hotelId: string): Promise<Review[]> {
    return this.reviewRepository.find({
      where: { hotelId },
      relations: {
        hotel: true,
        platform: true,
      },
      order: {
        reviewDate: 'DESC',
        id: 'DESC',
      },
    });
  }

  async update(id: string, dto: UpdateReviewDto): Promise<Review> {
    const review = await this.findOne(id);

    Object.assign(review, {
      hotelId: dto.hotelId ?? review.hotelId,
      platformId: dto.platformId ?? review.platformId,
      externalReviewId: dto.externalReviewId ?? review.externalReviewId,
      authorName: dto.authorName ?? review.authorName,
      authorProfileUrl: dto.authorProfileUrl ?? review.authorProfileUrl,
      originalRating: dto.originalRating ?? review.originalRating,
      normalizedRating: dto.normalizedRating ?? review.normalizedRating,
      ratingScaleMin: dto.ratingScaleMin ?? review.ratingScaleMin,
      ratingScaleMax: dto.ratingScaleMax ?? review.ratingScaleMax,
      reviewTitle: dto.reviewTitle ?? review.reviewTitle,
      reviewText: dto.reviewText ?? review.reviewText,
      language: dto.language ?? review.language,
      travelerType: dto.travelerType ?? review.travelerType,
      roomType: dto.roomType ?? review.roomType,
      stayDate: dto.stayDate ?? review.stayDate,
      reviewDate: dto.reviewDate ?? review.reviewDate,
      sourceUrl: dto.sourceUrl ?? review.sourceUrl,
      rawPayload: dto.rawPayload ?? review.rawPayload,
      processingStatus: dto.processingStatus ?? review.processingStatus,
      isDuplicate: dto.isDuplicate ?? review.isDuplicate,
    });

    try {
      return await this.reviewRepository.save(review);
    } catch (error) {
      const dbError = error as { code?: string };

      if (dbError.code === '23505') {
        throw new ConflictException('Review already exists on this platform');
      }

      if (dbError.code === '23503') {
        throw new BadRequestException('hotelId or platformId does not exist');
      }

      throw error;
    }
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const review = await this.findOne(id);

    await this.reviewRepository.remove(review);

    return { deleted: true };
  }

  async generateResponse(reviewId: string) {
    const review = await this.findOne(reviewId);
    const text = review.reviewText.toLowerCase();

    let responseText = '';

    const hasNegative =
      text.includes('chậm') ||
      text.includes('ồn') ||
      text.includes('bẩn') ||
      text.includes('tệ') ||
      text.includes('kém') ||
      text.includes('khó chịu');

    const hasPositive =
      text.includes('sạch') ||
      text.includes('tốt') ||
      text.includes('thân thiện') ||
      text.includes('đẹp') ||
      text.includes('hài lòng');

    if (hasNegative) {
      responseText =
        `Kính chào ${review.authorName ?? 'Quý khách'},\n\n` +
        'Cảm ơn Quý khách đã dành thời gian chia sẻ trải nghiệm tại khách sạn. Chúng tôi rất tiếc vì một số điểm trong quá trình lưu trú chưa đáp ứng kỳ vọng của Quý khách. Những phản hồi về vấn đề Quý khách nêu đã được ghi nhận và chuyển đến bộ phận phụ trách để kiểm tra, cải thiện trong thời gian sớm nhất.\n\n' +
        'Khách sạn rất mong có cơ hội được đón tiếp Quý khách trong lần lưu trú tiếp theo để mang đến trải nghiệm tốt hơn.\n\n' +
        'Trân trọng,\nĐội ngũ chăm sóc khách hàng';
    } else if (hasPositive) {
      responseText =
        `Kính chào ${review.authorName ?? 'Quý khách'},\n\n` +
        'Cảm ơn Quý khách đã dành thời gian chia sẻ đánh giá tích cực. Chúng tôi rất vui khi biết Quý khách hài lòng với trải nghiệm tại khách sạn. Đây là động lực lớn để đội ngũ tiếp tục duy trì và nâng cao chất lượng dịch vụ.\n\n' +
        'Rất mong được tiếp tục chào đón Quý khách trong những kỳ nghỉ sắp tới.\n\n' +
        'Trân trọng,\nĐội ngũ chăm sóc khách hàng';
    } else {
      responseText =
        `Kính chào ${review.authorName ?? 'Quý khách'},\n\n` +
        'Cảm ơn Quý khách đã chia sẻ đánh giá về trải nghiệm lưu trú. Chúng tôi ghi nhận ý kiến của Quý khách và sẽ tiếp tục cải thiện chất lượng dịch vụ để mang lại trải nghiệm tốt hơn.\n\n' +
        'Trân trọng,\nĐội ngũ chăm sóc khách hàng';
    }

    const response = this.reviewResponseRepository.create({
      reviewId: review.id,
      responseText,
      status: 'suggested',

      createdByUserId: null,

      postedAt: null,
    });

    return this.reviewResponseRepository.save(response);
  }

  async getResponsesByReview(reviewId: string) {
    await this.findOne(reviewId);

    return this.reviewResponseRepository.find({
      where: {
        reviewId,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async updateResponseStatus(responseId: string, status: string) {
    const response = await this.reviewResponseRepository.findOne({
      where: {
        id: responseId,
      },
    });

    if (!response) {
      throw new NotFoundException('Review response not found');
    }

    response.status = status;

    if (status === 'posted') {
      response.postedAt = new Date();
    }

    return this.reviewResponseRepository.save(response);
  }
}
