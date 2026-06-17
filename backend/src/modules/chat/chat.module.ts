import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Hotel } from '../../database/entities/hotel.entity';
import { AiClientModule } from '../ai-client/ai-client.module';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Hotel]),
    AiClientModule,
  ],
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule {}
