import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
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
  generateForHotel(@Param('hotelId') hotelId: string) {
    return this.service.generateForHotel(hotelId);
  }

  @Get('hotels/:hotelId')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findByHotel(@Param('hotelId') hotelId: string) {
    return this.service.findByHotel(hotelId);
  }
}
