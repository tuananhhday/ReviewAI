// TODO(contract-cleanup): legacy alerts view-model service. Alerts are outside
// the core backend handoff contract until normalized alert rules are defined.
import { mockAlertsData } from '@/lib/mock-data-extra';
import { simulateLatency } from '@/lib/api';
import type { AlertsData } from '@/types/alerts';

export async function getAlertsData(): Promise<AlertsData> {
  await simulateLatency();
  return mockAlertsData;
}
