import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../database/entities/user.entity';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { DashboardReportsService } from './dashboard-reports.service';

@ApiTags('dashboard-reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dashboard-reports')
export class DashboardReportsController {
  constructor(private readonly service: DashboardReportsService) {}

  @Post('hotels/:hotelId/generate')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  generate(
    @Param('hotelId') hotelId: string,
    @Body('reportType') reportType?: string,
  ) {
    return this.service.generateForHotel(hotelId, reportType ?? 'weekly');
  }

  @Get('hotels/:hotelId')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findByHotel(@Param('hotelId') hotelId: string) {
    return this.service.findByHotel(hotelId);
  }
}
