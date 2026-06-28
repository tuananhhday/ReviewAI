import { simulateLatency } from '@/lib/api';
import { fetchBackend, getBackendHotelId, isBackendConfigured } from '@/lib/backend-api';
import { insights, issueClusters, recommendationRecords } from '@/lib/demo-data';
import { mapBackendRecommendation, toArray } from './backend-adapters';
import { backendResult, mockResult, type ServiceResult } from './data-source';

type RecommendationsData = Awaited<ReturnType<typeof buildMockRecommendations>>;

export async function getRecommendationsData(): Promise<
  ServiceResult<RecommendationsData>
> {
  const hotelId = getBackendHotelId();

  if (isBackendConfigured() && hotelId) {
    try {
      const data = await fetchBackend<unknown[]>(`/api/recommendations/hotels/${hotelId}`, {
        auth: true,
      });

      return backendResult(
        toArray(data).map((item) => ({
          recommendation: mapBackendRecommendation(item),
          issue: undefined,
          insight: undefined,
        })),
      );
    } catch (error) {
      throw error;
    }
  }

  return mockResult(await buildMockRecommendations());
}

async function buildMockRecommendations() {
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

export async function updateRecommendationsStatus(
  ids: string[],
  status: string,
): Promise<ServiceResult<{ success: boolean }>> {
  const hotelId = getBackendHotelId();

  if (isBackendConfigured() && hotelId) {
    try {
      await Promise.all(
        ids.map((id) =>
          fetchBackend<unknown>(`/api/recommendations/${id}/status`, {
            method: 'PATCH',
            auth: true,
            body: JSON.stringify({ status }),
          }),
        ),
      );
      return backendResult({ success: true });
    } catch (error) {
      throw error;
    }
  }

  return mockResult({ success: true });
}

