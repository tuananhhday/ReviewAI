import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../database/entities/user.entity';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { DashboardService } from './dashboard.service';

@ApiTags('dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Lấy dashboard tổng quan toàn hệ thống' })
  getSystemDashboard() {
    return this.dashboardService.getSystemDashboard();
  }

  @Get('hotels/:hotelId')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Lấy dashboard theo khách sạn' })
  getHotelDashboard(@Param('hotelId') hotelId: string) {
    return this.dashboardService.getHotelDashboard(hotelId);
  }

  @Get('hotels/:hotelId/trends')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({
    summary: 'Lấy xu hướng review/rating theo ngày của khách sạn',
  })
  getHotelReviewTrends(@Param('hotelId') hotelId: string) {
    return this.dashboardService.getHotelReviewTrends(hotelId);
  }

  @Get('hotels/:hotelId/issues-summary')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Lấy tổng quan issue của khách sạn' })
  getHotelIssueSummary(@Param('hotelId') hotelId: string) {
    return this.dashboardService.getHotelIssueSummary(hotelId);
  }
}
