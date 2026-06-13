import { simulateLatency } from '@/lib/api';
import { insights, issueClusters, recommendationRecords } from '@/lib/demo-data';

export async function getRecommendationsData() {
  await simulateLatency();

  return recommendationRecords.map((recommendation) => ({
    recommendation,
    issue: recommendation.issueClusterId
      ? issueClusters.find((issue) => issue.id === recommendation.issueClusterId)
      : undefined,
    insight: recommendation.insightId
      ? insights.find((insight) => insight.id === recommendation.insightId)
      : undefined,
  }));
}
