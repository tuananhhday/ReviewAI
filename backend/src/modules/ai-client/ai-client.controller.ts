import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AiClientService } from './ai-client.service';

@ApiTags('ai-service')
@Controller('ai-service')
export class AiClientController {
  constructor(private readonly aiClientService: AiClientService) {}

  @Get('health')
  @ApiOperation({ summary: 'Kiểm tra kết nối tới FastAPI AI service' })
  async health() {
    const [health, status] = await Promise.all([
      this.aiClientService.health(),
      this.aiClientService.status(),
    ]);

    return {
      serviceUrl: this.aiClientService.getBaseUrl(),
      health,
      status,
    };
  }
}
