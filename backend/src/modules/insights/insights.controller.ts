import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../database/entities/user.entity';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { InsightsService } from './insights.service';

@ApiTags('insights')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('insights')
export class InsightsController {
  constructor(private readonly service: InsightsService) {}

  @Post('hotels/:hotelId/generate')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  generateForHotel(@Param('hotelId') hotelId: string) {
    return this.service.generateForHotel(hotelId);
  }

  @Get('hotels/:hotelId')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  findByHotel(@Param('hotelId') hotelId: string) {
    return this.service.findByHotel(hotelId);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
}
