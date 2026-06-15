// TODO(contract-cleanup): legacy reviews view-model service. Replace with
// normalized review_records/review_aspects API once backend is ready.
import { fetchBackend, getBackendHotelId, isBackendConfigured } from '@/lib/backend-api';
import { mockReviewsData } from '@/lib/mock-data-extra';
import { simulateLatency } from '@/lib/api';
import type { ReviewsData } from '@/types/reviews';
import { mapBackendReviewListItem, toArray } from './backend-adapters';
import { backendResult, mockResult, type ServiceResult } from './data-source';

export async function getReviewsData(): Promise<ServiceResult<ReviewsData>> {
  const hotelId = getBackendHotelId();

  if (isBackendConfigured() && hotelId) {
    try {
      const data = await fetchBackend<unknown[]>(`/api/reviews/hotel/${hotelId}`, {
        auth: true,
      });
      const items = toArray(data).map(mapBackendReviewListItem);

      return backendResult({
        total: items.length,
        items,
      });
    } catch {
      // Fall through to mock data when backend is unavailable.
    }
  }

  await simulateLatency();
  return mockResult(mockReviewsData);
}
