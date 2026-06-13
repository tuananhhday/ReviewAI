import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HotelPlatformAccount } from '../../database/entities/hotel-platform-account.entity';
import { HotelPlatformAccountsController } from './hotel-platform-accounts.controller';
import { HotelPlatformAccountsService } from './hotel-platform-accounts.service';

@Module({
  imports: [TypeOrmModule.forFeature([HotelPlatformAccount])],
  controllers: [HotelPlatformAccountsController],
  providers: [HotelPlatformAccountsService],
})
export class HotelPlatformAccountsModule {}
