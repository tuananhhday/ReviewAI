// TODO(contract-cleanup): legacy reviews view-model service. Replace with
// normalized review_records/review_aspects API once backend is ready.
import { mockReviewsData } from '@/lib/mock-data-extra';
import { simulateLatency } from '@/lib/api';
import type { ReviewsData } from '@/types/reviews';

export async function getReviewsData(): Promise<ReviewsData> {
  await simulateLatency();
  return mockReviewsData;
}
