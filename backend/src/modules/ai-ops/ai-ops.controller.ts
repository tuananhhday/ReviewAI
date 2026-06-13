import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../database/entities/user.entity';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AiOpsService } from './ai-ops.service';

@ApiTags('ai-ops')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('ai-ops')
export class AiOpsController {
  constructor(private readonly service: AiOpsService) {}

  @Get('hotels/:hotelId/jobs')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findJobsByHotel(@Param('hotelId') hotelId: string) {
    return this.service.findJobsByHotel(hotelId);
  }

  @Get('jobs/:jobId/model-runs')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findModelRuns(@Param('jobId') jobId: string) {
    return this.service.findModelRunsByJob(jobId);
  }

  @Post('prompt-versions')
  @Roles(UserRole.ADMIN)
  createPrompt(@Body() dto: any) {
    return this.service.createPromptVersion(dto);
  }

  @Get('prompt-versions')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findPrompts() {
    return this.service.findPrompts();
  }
}
