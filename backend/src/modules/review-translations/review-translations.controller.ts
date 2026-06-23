import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../database/entities/user.entity';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ReviewTranslationsService } from './review-translations.service';

@ApiTags('review-translations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('review-translations')
export class ReviewTranslationsController {
  constructor(private readonly service: ReviewTranslationsService) {}

  @Post('reviews/:reviewId/translate')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  translateReview(
    @Param('reviewId') reviewId: string,
    @Body('targetLanguage') targetLanguage?: string,
  ) {
    return this.service.translateReview(reviewId, targetLanguage ?? 'vi');
  }

  @Post('hotels/:hotelId/process')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  processHotel(
    @Param('hotelId') hotelId: string,
    @Body('targetLanguage') targetLanguage?: string,
  ) {
    return this.service.processHotel(hotelId, targetLanguage ?? 'vi');
  }

  @Get('reviews/:reviewId')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR, UserRole.CSKH)
  findByReview(@Param('reviewId') reviewId: string) {
    return this.service.findByReview(reviewId);
  }
}
