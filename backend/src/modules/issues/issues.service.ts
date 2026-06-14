import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IssueCluster } from '../../database/entities/issue-cluster.entity';
import { ReviewIssueMapping } from '../../database/entities/review-issue-mapping.entity';

@Injectable()
export class IssuesService {
  constructor(
    @InjectRepository(IssueCluster)
    private readonly issueClusterRepository: Repository<IssueCluster>,

    @InjectRepository(ReviewIssueMapping)
    private readonly reviewIssueMappingRepository: Repository<ReviewIssueMapping>,
  ) {}

  async findByHotel(hotelId: string) {
    return this.issueClusterRepository.find({
      where: {
        hotelId,
      },
      order: {
        priorityScore: 'DESC',
        id: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const issue = await this.issueClusterRepository.findOne({
      where: {
        id,
      },
    });

    if (!issue) {
      throw new NotFoundException('Issue cluster not found');
    }

    return issue;
  }

  async getEvidence(id: string) {
    await this.findOne(id);

    return this.reviewIssueMappingRepository.find({
      where: {
        issueClusterId: id,
      },
      relations: {
        review: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async updateStatus(id: string, status: string) {
    const allowedStatuses = ['open', 'in_progress', 'resolved', 'ignored'];

    if (!allowedStatuses.includes(status)) {
      throw new BadRequestException(
        'Status must be one of: open, in_progress, resolved, ignored',
      );
    }

    const issue = await this.findOne(id);

    issue.status = status;

    return this.issueClusterRepository.save(issue);
  }

  async updateSeverity(id: string, severityLevel: string) {
    const allowedSeverities = ['low', 'medium', 'high', 'critical'];

    if (!allowedSeverities.includes(severityLevel)) {
      throw new BadRequestException(
        'Severity must be one of: low, medium, high, critical',
      );
    }

    const issue = await this.findOne(id);

    issue.severityLevel = severityLevel;

    return this.issueClusterRepository.save(issue);
  }
}
