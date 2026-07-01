import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Recommendation } from '../../database/entities/recommendation.entity';
import { IssueCluster } from '../../database/entities/issue-cluster.entity';

@Injectable()
export class RecommendationsService {
  constructor(
    @InjectRepository(Recommendation)
    private readonly recommendationRepository: Repository<Recommendation>,

    @InjectRepository(IssueCluster)
    private readonly issueClusterRepository: Repository<IssueCluster>,
  ) {}

  async generateForHotel(hotelId: string) {
    const issues = await this.issueClusterRepository.find({
      where: {
        hotelId,
        status: 'open',
      },
      order: {
        priorityScore: 'DESC',
      },
    });

    if (issues.length === 0) {
      return {
        hotelId,
        message: 'No open issues found for this hotel',
        recommendations: [],
      };
    }

    const recommendations: Recommendation[] = [];

    for (const issue of issues) {
      let recommendation = await this.recommendationRepository.findOne({
        where: {
          hotelId,
          issueClusterId: issue.id,
        },
      });

      const generated = this.buildRecommendation(issue);
      const descriptionWithSteps =
        generated.description +
        (generated.actionSteps
          ? '\n\n**Các hành động đề xuất:**\n' +
            generated.actionSteps.map((step) => `- ${step}`).join('\n')
          : '');

      if (!recommendation) {
        recommendation = this.recommendationRepository.create({
          hotelId,
          issueClusterId: issue.id,
          title: generated.title,
          description: descriptionWithSteps,

          priorityLevel: generated.priorityLevel,
          impactScore: generated.impactScore,
          effortLevel: generated.effortLevel,
          status: 'todo',
        });
      } else {
        recommendation.title = generated.title;
        recommendation.description = descriptionWithSteps;

        recommendation.priorityLevel = generated.priorityLevel;
        recommendation.impactScore = generated.impactScore;
        recommendation.effortLevel = generated.effortLevel;
      }

      recommendations.push(
        await this.recommendationRepository.save(recommendation),
      );
    }

    return {
      hotelId,
      totalIssues: issues.length,
      totalRecommendations: recommendations.length,
      recommendations,
    };
  }

  async findByHotel(hotelId: string) {
    return this.recommendationRepository.find({
      where: {
        hotelId,
      },
      order: {
        impactScore: 'DESC',
        id: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const recommendation = await this.recommendationRepository.findOne({
      where: { id },
    });

    if (!recommendation) {
      throw new NotFoundException('Recommendation not found');
    }

    return recommendation;
  }

  async updateStatus(id: string, status: string) {
    const recommendation = await this.findOne(id);

    recommendation.status = status;

    return this.recommendationRepository.save(recommendation);
  }

  private buildRecommendation(issue: IssueCluster) {
    const name = issue.clusterName.toLowerCase();

    if (name.includes('check-in')) {
      return {
        title: 'Tối ưu quy trình check-in giờ cao điểm',
        description:
          'Khách đang phản ánh check-in chậm. Cần giảm thời gian chờ và chuẩn bị thông tin khách trước khi đến.',
        actionSteps: [
          'Bố trí thêm nhân sự lễ tân vào khung giờ cao điểm',
          'Chuẩn bị pre-checkin cho khách đã đặt phòng',
          'Tạo quầy ưu tiên cho khách gia đình hoặc khách đoàn',
          'Theo dõi thời gian check-in trung bình mỗi ngày',
        ],
        priorityLevel: 'high',
        impactScore: '85.00',
        effortLevel: 'medium',
      };
    }

    if (name.includes('ồn')) {
      return {
        title: 'Giảm tiếng ồn và cải thiện cách âm phòng',
        description:
          'Khách phản ánh phòng ồn. Đây là vấn đề ảnh hưởng trực tiếp đến giấc ngủ và điểm rating.',
        actionSteps: [
          'Kiểm tra các phòng bị phản ánh nhiều về tiếng ồn',
          'Ưu tiên xếp phòng yên tĩnh cho khách gia đình',
          'Bổ sung gioăng cửa hoặc rèm cách âm nếu cần',
          'Ghi chú phòng có nguy cơ ồn trong hệ thống vận hành',
        ],
        priorityLevel: 'high',
        impactScore: '82.00',
        effortLevel: 'high',
      };
    }

    if (name.includes('vệ sinh')) {
      return {
        title: 'Tăng kiểm soát chất lượng vệ sinh phòng',
        description:
          'Review cho thấy khách chưa hài lòng với độ sạch. Cần kiểm tra quy trình housekeeping.',
        actionSteps: [
          'Tạo checklist vệ sinh phòng trước khi giao khách',
          'Supervisor kiểm tra ngẫu nhiên phòng mỗi ngày',
          'Ghi nhận phòng bị phàn nàn để xử lý lại ngay',
          'Đào tạo lại tiêu chuẩn vệ sinh cho housekeeping',
        ],
        priorityLevel: 'high',
        impactScore: '88.00',
        effortLevel: 'medium',
      };
    }

    if (name.includes('ẩm thực')) {
      return {
        title: 'Cải thiện chất lượng bữa sáng và đồ ăn',
        description:
          'Khách có phản hồi về ẩm thực. Cần cải thiện sự đa dạng, chất lượng và tốc độ phục vụ.',
        actionSteps: [
          'Khảo sát món ăn bị phàn nàn nhiều nhất',
          'Bổ sung lựa chọn món Việt và món quốc tế',
          'Kiểm tra chất lượng buffet vào cuối khung giờ sáng',
          'Theo dõi sentiment về food sau mỗi tuần',
        ],
        priorityLevel: 'medium',
        impactScore: '72.00',
        effortLevel: 'medium',
      };
    }

    return {
      title: `Xử lý vấn đề: ${issue.clusterName}`,
      description:
        issue.clusterSummary ??
        'Cần theo dõi và xử lý vấn đề được khách phản ánh.',
      actionSteps: [
        'Đọc các evidence quote liên quan',
        'Xác định bộ phận chịu trách nhiệm',
        'Đặt deadline xử lý',
        'Theo dõi sentiment sau khi cải thiện',
      ],
      priorityLevel: issue.severityLevel,
      impactScore: issue.priorityScore,
      effortLevel: 'medium',
    };
  }
}
