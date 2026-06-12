import { mockDashboardData } from '@/lib/mock-data';
import { simulateLatency } from '@/lib/api';
import type { DashboardData } from '@/types/dashboard';

/**
 * Lấy dữ liệu dashboard.
 * Hiện tại: mock. Sau này: query DB hoặc gọi microservice AI.
 */
export async function getDashboardData(): Promise<DashboardData> {
  await simulateLatency();
  return mockDashboardData;
}
