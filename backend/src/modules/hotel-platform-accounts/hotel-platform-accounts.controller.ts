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
import { UserRole } from '../../database/entities/user.entity';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { HotelPlatformAccount } from '../../database/entities/hotel-platform-account.entity';
import { HotelPlatformAccountsService } from './hotel-platform-accounts.service';

@ApiTags('hotel-platform-accounts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('hotel-platform-accounts')
export class HotelPlatformAccountsController {
  constructor(private readonly service: HotelPlatformAccountsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Kết nối khách sạn với nền tảng review/crawl' })
  create(@Body() dto: Partial<HotelPlatformAccount>) {
    return this.service.create(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findAll() {
    return this.service.findAll();
  }

  @Get('hotels/:hotelId')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findByHotel(@Param('hotelId') hotelId: string) {
    return this.service.findByHotel(hotelId);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  update(@Param('id') id: string, @Body() dto: Partial<HotelPlatformAccount>) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
