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
    let firstError: unknown = null;
    try {
      const metrics = await fetchBackend<unknown[]>(`/api/trend-metrics/hotels/${hotelId}`, {
        auth: true,
      });
      const mappedMetrics = mapBackendTrendMetrics(toArray(metrics), hotelId);

      if (mappedMetrics.length > 0) return backendResult(mappedMetrics);
    } catch (error) {
      firstError = error;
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
    } catch (error) {
      throw firstError || error;
    }

    throw firstError || new Error('No trend data returned from backend');
  }

  return mockResult(trendMetrics);
}
