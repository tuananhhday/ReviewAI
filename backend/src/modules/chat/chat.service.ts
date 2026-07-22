// Trigger reload to load new env config
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hotel } from '../../database/entities/hotel.entity';
import { AiClientService } from '../ai-client/ai-client.service';
import { AskHotelAssistantDto } from './dto/ask-hotel-assistant.dto';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Hotel)
    private readonly hotelRepository: Repository<Hotel>,
    private readonly aiClientService: AiClientService,
  ) {}

  async askHotelAssistant(
    hotelId: string,
    dto: AskHotelAssistantDto,
    user: any,
  ) {
    const question = dto.question;
    if (!question || question.trim().length === 0) {
      throw new BadRequestException('Question is required');
    }

    const hotel = await this.hotelRepository.findOne({
      where: { id: hotelId },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    // Organization permission check
    if (hotel.organizationId && user && user.role !== 'admin') {
      if (user.organizationId !== hotel.organizationId) {
        throw new ForbiddenException(
          'You do not have permission to access this hotel',
        );
      }
    }

    const sessionId = dto.sessionId || dto.session_id;

    // Prepare Single Hotel Assistant request payload
    const payload = {
      message: question,
      hotel_id: hotelId,
      session_id: sessionId,
      mode: dto.mode || 'auto',
      filters: dto.filters,
      options: {
        includeEvidence: dto.options?.includeEvidence ?? true,
        returnAgentTrace: dto.options?.returnAgentTrace ?? true,
      },
    };

    try {
      const response = await this.aiClientService.runSingleHotelAssistant(payload);
      return {
        hotelId,
        hotelName: hotel.name,
        question,
        answer: response.answer,
        intent: response.intent,
        agentPath: response.agentPath || [],
        evidence: response.evidence || [],
        actions: response.actions,
        validation: response.validation,
        traceId: response.traceId,
        latencyMs: response.latencyMs,
      };
    } catch (error) {
      console.warn(
        '[CHAT-SERVICE] Multi-agent chat failed, falling back to legacy single agent:',
        error.message,
      );

      const chatResponse = await this.aiClientService.chat(
        question,
        '',
        hotelId,
        sessionId,
      );

      return {
        hotelId,
        hotelName: hotel.name,
        question,
        answer: chatResponse.response,
        intent: 'GENERAL',
        agentPath: ['legacy-agent-fallback'],
        evidence: [],
        validation: { passed: true, confidence: 1.0, warnings: [] },
        traceId: 'fallback-trace',
        latencyMs: 0,
      };
    }
  }

  async askHotelAssistantMultiAgent(
    hotelId: string,
    dto: AskHotelAssistantDto,
    user: any,
  ) {
    return this.askHotelAssistant(hotelId, dto, user);
  }

  getSuggestedQuestions(hotelId: string) {
    return {
      hotelId,
      questions: [
        'Tổng quan tình hình khách sạn này thế nào?',
        'Vấn đề nổi bật nhất hiện tại là gì?',
        'Có đề xuất cải thiện nào cần ưu tiên?',
        'Điểm rating trung bình hiện tại là bao nhiêu?',
        'Những issue nào đang open?',
      ],
    };
  }
}
