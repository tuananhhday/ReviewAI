import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../database/entities/user.entity';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ChatService } from './chat.service';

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
    @Body('question') question: string,
    @Body('session_id') sessionId?: string,
  ) {
    return this.chatService.askHotelAssistant(hotelId, question, sessionId);
  }

  @Get('hotels/:hotelId/suggested-questions')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR, UserRole.CSKH)
  @ApiOperation({ summary: 'Gợi ý câu hỏi cho trợ lý AI' })
  getSuggestedQuestions(@Param('hotelId') hotelId: string) {
    return this.chatService.getSuggestedQuestions(hotelId);
  }
}
