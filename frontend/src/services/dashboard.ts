// TODO(contract-cleanup): legacy dashboard view-model service. Backend contract
// should expose normalized aggregate endpoints documented in docs/API_CONTRACT.md.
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
