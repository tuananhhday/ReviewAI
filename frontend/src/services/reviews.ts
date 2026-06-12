import { mockReviewsData } from '@/lib/mock-data-extra';
import { simulateLatency } from '@/lib/api';
import type { ReviewsData } from '@/types/reviews';

export async function getReviewsData(): Promise<ReviewsData> {
  await simulateLatency();
  return mockReviewsData;
}
