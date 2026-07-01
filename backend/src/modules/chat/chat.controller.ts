import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { UserRole } from '../../database/entities/user.entity';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ChatService } from './chat.service';
import { AskHotelAssistantDto } from './dto/ask-hotel-assistant.dto';

@ApiTags('chat')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('hotels/:hotelId/ask')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR, UserRole.CSKH)
  @ApiOperation({ summary: 'Hỏi trợ lý AI nội bộ về tình hình khách sạn' })
  askHotelAssistant(
    @Param('hotelId') hotelId: string,
    @Body() dto: AskHotelAssistantDto,
    @Req() req: any,
  ) {
    return this.chatService.askHotelAssistant(hotelId, dto, req.user);
  }

  @Post('hotels/:hotelId/ask-multi-agent')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR, UserRole.CSKH)
  @ApiOperation({
    summary: 'Hỏi trợ lý AI nội bộ sử dụng kiến trúc Multi-Agent',
  })
  askHotelAssistantMultiAgent(
    @Param('hotelId') hotelId: string,
    @Body() dto: AskHotelAssistantDto,
    @Req() req: any,
  ) {
    return this.chatService.askHotelAssistantMultiAgent(hotelId, dto, req.user);
  }

  @Get('hotels/:hotelId/suggested-questions')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR, UserRole.CSKH)
  @ApiOperation({ summary: 'Gợi ý câu hỏi cho trợ lý AI' })
  getSuggestedQuestions(@Param('hotelId') hotelId: string) {
    return this.chatService.getSuggestedQuestions(hotelId);
  }
}
