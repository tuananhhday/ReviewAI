import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Insight } from '../../database/entities/insight.entity';
import { IssueCluster } from '../../database/entities/issue-cluster.entity';

@Injectable()
export class InsightsService {
  constructor(
    @InjectRepository(Insight)
    private readonly insightRepository: Repository<Insight>,
    @InjectRepository(IssueCluster)
    private readonly issueRepository: Repository<IssueCluster>,
  ) {}

  async generateForHotel(hotelId: string) {
    const issues = await this.issueRepository.find({
      where: { hotelId },
      order: { priorityScore: 'DESC' },
    });
    const insights: Insight[] = [];

    for (const issue of issues) {
      let insight = await this.insightRepository.findOne({
        where: { hotelId, issueClusterId: issue.id },
      });

      const payload = {
        hotelId,
        issueClusterId: issue.id,
        title: `Insight: ${issue.clusterName}`,
        insightSummary:
          issue.clusterSummary ?? `Khách đang phản ánh ${issue.clusterName}.`,
        insightType: 'issue',
        severityLevel: issue.severityLevel,
        impactScore: issue.priorityScore,
        evidenceCount: issue.reviewCount,
        status: issue.status === 'resolved' ? 'inactive' : 'active',
      };

      insight = insight
        ? Object.assign(insight, payload)
        : this.insightRepository.create(payload);
      insights.push(await this.insightRepository.save(insight));
    }

    return {
      hotelId,
      totalIssues: issues.length,
      totalInsights: insights.length,
      insights,
    };
  }

  findByHotel(hotelId: string) {
    return this.insightRepository.find({
      where: { hotelId },
      order: { impactScore: 'DESC', id: 'DESC' },
    });
  }

  async findOne(id: string) {
    const insight = await this.insightRepository.findOne({ where: { id } });
    if (!insight) throw new NotFoundException('Insight not found');
    return insight;
  }
}
