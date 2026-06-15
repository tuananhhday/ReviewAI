import { fetchBackend, getBackendHotelId, isBackendConfigured } from '@/lib/backend-api';
import { trendMetrics } from '@/lib/demo-data';
import type { TrendMetric } from '@/types/schema';
import {
  mapBackendDashboardTrends,
  mapBackendTrendMetrics,
  toArray,
} from './backend-adapters';
import { backendResult, mockResult, type ServiceResult } from './data-source';

export async function getTrendMetricsData(): Promise<ServiceResult<TrendMetric[]>> {
  const hotelId = getBackendHotelId();

  if (isBackendConfigured() && hotelId) {
    try {
      const metrics = await fetchBackend<unknown[]>(`/api/trend-metrics/hotels/${hotelId}`, {
        auth: true,
      });
      const mappedMetrics = mapBackendTrendMetrics(toArray(metrics), hotelId);

      if (mappedMetrics.length > 0) return backendResult(mappedMetrics);
    } catch {
      // Try the dashboard trend endpoint before falling back to mock data.
    }

    try {
      const dashboardTrends = await fetchBackend<unknown>(
        `/api/dashboard/hotels/${hotelId}/trends`,
        {
          auth: true,
        },
      );
      const mappedTrends = mapBackendDashboardTrends(dashboardTrends, hotelId);

      if (mappedTrends.length > 0) return backendResult(mappedTrends);
    } catch {
      // Fall through to deterministic mock data when backend is unavailable.
    }
  }

  return mockResult(trendMetrics);
}
