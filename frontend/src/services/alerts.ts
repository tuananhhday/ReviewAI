import { mockAlertsData } from '@/lib/mock-data-extra';
import { simulateLatency } from '@/lib/api';
import type { AlertsData } from '@/types/alerts';

export async function getAlertsData(): Promise<AlertsData> {
  await simulateLatency();
  return mockAlertsData;
}
