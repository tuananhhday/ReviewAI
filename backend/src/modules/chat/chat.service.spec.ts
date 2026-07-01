import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatService } from './chat.service';
import { Hotel } from '../../database/entities/hotel.entity';
import { AiClientService } from '../ai-client/ai-client.service';
import { AskHotelAssistantDto } from './dto/ask-hotel-assistant.dto';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('ChatService', () => {
  let service: ChatService;
  let hotelRepository: Repository<Hotel>;
  let aiClientService: AiClientService;

  const mockHotel = {
    id: '1',
    name: 'Test Resort DaNang',
    organizationId: 'org-123',
  };

  const mockUser = {
    userId: 'usr-1',
    role: 'operator',
    organizationId: 'org-123',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatService,
        {
          provide: getRepositoryToken(Hotel),
          useValue: {
            findOne: jest.fn().mockResolvedValue(mockHotel),
          },
        },
        {
          provide: AiClientService,
          useValue: {
            runMultiAgentChat: jest.fn(),
            chat: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ChatService>(ChatService);
    hotelRepository = module.get<Repository<Hotel>>(getRepositoryToken(Hotel));
    aiClientService = module.get<AiClientService>(AiClientService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should throw BadRequestException if question is empty', async () => {
    const dto: AskHotelAssistantDto = { question: '   ' };
    await expect(service.askHotelAssistant('1', dto, mockUser)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should throw NotFoundException if hotel is not found', async () => {
    jest.spyOn(hotelRepository, 'findOne').mockResolvedValueOnce(null);
    const dto: AskHotelAssistantDto = { question: 'Tóm tắt review' };
    await expect(
      service.askHotelAssistant('999', dto, mockUser),
    ).rejects.toThrow(NotFoundException);
  });

  it('should call runMultiAgentChat when query is processed successfully', async () => {
    const dto: AskHotelAssistantDto = {
      question: 'Có bao nhiêu review?',
      filters: { platform: 'Booking' },
      options: { includeEvidence: true },
    };

    const mockMultiAgentResponse = {
      answer: 'Báo cáo thống kê',
      intent: 'REVIEW_COUNT',
      agentPath: [
        'guardrail',
        'intent_router',
        'data_analyst',
        'validation',
        'formatter',
        'memory',
      ],
      evidence: [],
      validation: { passed: true, confidence: 1.0, warnings: [] },
      traceId: 'trace-123',
      latencyMs: 15,
    };

    const runMultiAgentChatSpy = jest
      .spyOn(aiClientService, 'runMultiAgentChat')
      .mockResolvedValueOnce(mockMultiAgentResponse);

    const result = await service.askHotelAssistant('1', dto, mockUser);

    expect(runMultiAgentChatSpy).toHaveBeenCalled();
    expect(result.answer).toEqual('Báo cáo thống kê');
    expect(result.intent).toEqual('REVIEW_COUNT');
    expect(result.agentPath).toContain('data_analyst');
  });

  it('should fallback to legacy agent if multi-agent call fails', async () => {
    const dto: AskHotelAssistantDto = {
      question: 'Khách chê gì nhiều nhất?',
    };

    const runMultiAgentChatSpy = jest
      .spyOn(aiClientService, 'runMultiAgentChat')
      .mockRejectedValueOnce(new Error('Connection failed'));

    const chatSpy = jest.spyOn(aiClientService, 'chat').mockResolvedValueOnce({
      response: 'Legacy response',
      analysis: 'Legacy analysis',
    });

    const result = await service.askHotelAssistant('1', dto, mockUser);

    expect(runMultiAgentChatSpy).toHaveBeenCalled();
    expect(chatSpy).toHaveBeenCalled();
    expect(result.answer).toEqual('Legacy response');
    expect(result.agentPath).toEqual(['legacy-agent-fallback']);
  });
});
