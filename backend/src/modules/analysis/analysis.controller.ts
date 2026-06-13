import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../../database/entities/user.entity';
import { AnalysisService } from './analysis.service';

@ApiTags('analysis')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('analysis')
export class AnalysisController {
  constructor(private readonly analysisService: AnalysisService) {}

  @Post('seed-aspects')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Tạo danh sách aspect mặc định' })
  seedDefaultAspects() {
    return this.analysisService.seedDefaultAspects();
  }

  @Get('aspects')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR, UserRole.CSKH)
  @ApiOperation({ summary: 'Lấy danh sách aspect' })
  getAspects() {
    return this.analysisService.getAspects();
  }

  @Post('reviews/:reviewId/analyze')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Phân tích sentiment/aspect cho một review' })
  analyzeReview(@Param('reviewId') reviewId: string) {
    return this.analysisService.analyzeReview(reviewId);
  }

  @Post('hotels/:hotelId/analyze-reviews')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({
    summary: 'Phân tích hàng loạt review chưa phân tích của khách sạn',
  })
  analyzeReviewsByHotel(@Param('hotelId') hotelId: string) {
    return this.analysisService.analyzeReviewsByHotel(hotelId);
  }

  @Get('reviews/:reviewId')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR, UserRole.CSKH)
  @ApiOperation({ summary: 'Lấy kết quả phân tích của một review' })
  getReviewAnalysis(@Param('reviewId') reviewId: string) {
    return this.analysisService.getReviewAnalysis(reviewId);
  }

  @Post('hotels/:hotelId/issue-clusters')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Gom cụm vấn đề lặp lại theo khách sạn' })
  generateIssueClusters(@Param('hotelId') hotelId: string) {
    return this.analysisService.generateIssueClusters(hotelId);
  }

  @Get('hotels/:hotelId/issue-clusters')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Lấy danh sách cụm vấn đề của khách sạn' })
  getIssueClusters(@Param('hotelId') hotelId: string) {
    return this.analysisService.getIssueClusters(hotelId);
  }
}
