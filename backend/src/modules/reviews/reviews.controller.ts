import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../../database/entities/user.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ReviewsService } from './reviews.service';

@ApiTags('reviews')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Tạo review mới' })
  create(@Body() dto: CreateReviewDto) {
    return this.reviewsService.create(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR, UserRole.CSKH)
  @ApiOperation({ summary: 'Lấy danh sách review' })
  findAll() {
    return this.reviewsService.findAll();
  }

  @Get('hotel/:hotelId')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR, UserRole.CSKH)
  @ApiOperation({ summary: 'Lấy review theo khách sạn' })
  findByHotel(@Param('hotelId') hotelId: string) {
    return this.reviewsService.findByHotel(hotelId);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR, UserRole.CSKH)
  @ApiOperation({ summary: 'Lấy chi tiết review' })
  findOne(@Param('id') id: string) {
    return this.reviewsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Cập nhật review' })
  update(@Param('id') id: string, @Body() dto: UpdateReviewDto) {
    return this.reviewsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Xóa review' })
  remove(@Param('id') id: string) {
    return this.reviewsService.remove(id);
  }

  @Post(':id/generate-response')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.CSKH)
  @ApiOperation({ summary: 'Sinh gợi ý phản hồi cho review' })
  generateResponse(@Param('id') id: string) {
    return this.reviewsService.generateResponse(id);
  }

  @Get(':id/responses')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.CSKH)
  @ApiOperation({ summary: 'Lấy danh sách phản hồi gợi ý của review' })
  getResponsesByReview(@Param('id') id: string) {
    return this.reviewsService.getResponsesByReview(id);
  }

  @Patch('responses/:responseId/status')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.CSKH)
  @ApiOperation({ summary: 'Cập nhật trạng thái phản hồi review' })
  updateResponseStatus(
    @Param('responseId') responseId: string,
    @Body('status') status: string,
  ) {
    return this.reviewsService.updateResponseStatus(responseId, status);
  }
}
