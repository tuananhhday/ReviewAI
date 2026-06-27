// Trigger reload to load new env config
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hotel } from '../../database/entities/hotel.entity';
import { AiClientService } from '../ai-client/ai-client.service';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Hotel)
    private readonly hotelRepository: Repository<Hotel>,
    private readonly aiClientService: AiClientService,
  ) {}

  async askHotelAssistant(hotelId: string, question: string, sessionId?: string) {
    if (!question || question.trim().length === 0) {
      throw new BadRequestException('Question is required');
    }

    const hotel = await this.hotelRepository.findOne({
      where: { id: hotelId },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    // Call the Python AI Service to run the 9-step pipeline
    const chatResponse = await this.aiClientService.chat(question, '', hotelId, sessionId);

    return {
      hotelId,
      hotelName: hotel.name,
      question,
      answer: chatResponse.response,
      analysis: chatResponse.analysis || '',
    };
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
