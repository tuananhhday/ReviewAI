import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../database/entities/user.entity';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CompetitorComparisonsService } from './competitor-comparisons.service';

@ApiTags('competitor-comparisons')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('competitor-comparisons')
export class CompetitorComparisonsController {
  constructor(private readonly service: CompetitorComparisonsService) {}

  @Post('hotels/:hotelId/generate')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({
    summary: 'Tính lại so sánh đối thủ (bao gồm auto-sync danh sách in-system)',
  })
  generateForHotel(@Param('hotelId') hotelId: string) {
    return this.service.generateForHotel(hotelId);
  }

  @Post('hotels/:hotelId/sync')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({
    summary: 'Đồng bộ danh sách đối thủ từ bảng hotels (không tính lại scores)',
  })
  syncCompetitors(@Param('hotelId') hotelId: string) {
    return this.service.syncCompetitorsFromHotels(hotelId);
  }

  @Get('hotels/:hotelId')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Lấy danh sách so sánh đối thủ của khách sạn' })
  findByHotel(@Param('hotelId') hotelId: string) {
    return this.service.findByHotel(hotelId);
  }
}
