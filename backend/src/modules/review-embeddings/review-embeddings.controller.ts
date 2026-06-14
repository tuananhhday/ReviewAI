import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../database/entities/user.entity';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ReviewEmbeddingsService } from './review-embeddings.service';

@ApiTags('review-embeddings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('review-embeddings')
export class ReviewEmbeddingsController {
  constructor(private readonly service: ReviewEmbeddingsService) {}

  @Post('reviews/:reviewId/generate')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  generateForReview(@Param('reviewId') reviewId: string) {
    return this.service.generateForReview(reviewId);
  }

  @Post('hotels/:hotelId/generate')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  generateForHotel(@Param('hotelId') hotelId: string) {
    return this.service.generateForHotel(hotelId);
  }

  @Post('hotels/:hotelId/search')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR, UserRole.CSKH)
  search(@Param('hotelId') hotelId: string, @Body('query') query: string) {
    return this.service.search(hotelId, query ?? '');
  }
}
