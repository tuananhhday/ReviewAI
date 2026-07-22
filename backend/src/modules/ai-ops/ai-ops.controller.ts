import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../database/entities/user.entity';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PromptVersion } from '../../database/entities/prompt-version.entity';
import { AiOpsService } from './ai-ops.service';
import { AnalysisService } from '../analysis/analysis.service';

@ApiTags('ai-ops')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('ai-ops')
export class AiOpsController {
  constructor(
    private readonly service: AiOpsService,
    private readonly analysisService: AnalysisService,
  ) {}

  @Get('hotels/:hotelId/analysis-summary')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  async getAnalysisSummary(@Param('hotelId') hotelId: string) {
    const jobs = await this.service.findJobsByHotel(hotelId);
    const runGroups = await Promise.all(
      jobs.map((job) =>
        this.service.findModelRunsByJob(job.id).catch(() => []),
      ),
    );
    const modelRuns = runGroups.flat();
    const promptVersions = await this.service.findPrompts();
    const aspects = await this.analysisService.getHotelAspectSentiment(hotelId);
    const evidence = await this.analysisService.getHotelAspectEvidence(hotelId);

    return {
      jobs,
      modelRuns,
      promptVersions,
      aspects,
      evidence,
    };
  }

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
  createPrompt(@Body() dto: Partial<PromptVersion>) {
    return this.service.createPromptVersion(dto);
  }

  @Get('prompt-versions')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  findPrompts() {
    return this.service.findPrompts();
  }
}
