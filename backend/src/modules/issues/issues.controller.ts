import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../database/entities/user.entity';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { IssuesService } from './issues.service';

@ApiTags('issues')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('issues')
export class IssuesController {
  constructor(private readonly issuesService: IssuesService) {}

  @Get('hotels/:hotelId')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Lấy danh sách vấn đề theo khách sạn' })
  findByHotel(@Param('hotelId') hotelId: string) {
    return this.issuesService.findByHotel(hotelId);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Lấy chi tiết vấn đề' })
  findOne(@Param('id') id: string) {
    return this.issuesService.findOne(id);
  }

  @Get(':id/evidence')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Lấy evidence quote của vấn đề' })
  getEvidence(@Param('id') id: string) {
    return this.issuesService.getEvidence(id);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Cập nhật trạng thái vấn đề' })
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.issuesService.updateStatus(id, status);
  }

  @Patch(':id/severity')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Cập nhật mức độ nghiêm trọng của vấn đề' })
  updateSeverity(
    @Param('id') id: string,
    @Body('severityLevel') severityLevel: string,
  ) {
    return this.issuesService.updateSeverity(id, severityLevel);
  }
}
