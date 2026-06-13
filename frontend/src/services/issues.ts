import { simulateLatency } from '@/lib/api';
import { aspectCatalog, getIssueEvidence, issueClusters } from '@/lib/demo-data';

export async function getIssuesData() {
  await simulateLatency();

  return issueClusters.map((issue) => ({
    issue,
    aspect: aspectCatalog.find((aspect) => aspect.id === issue.aspectId),
    evidence: getIssueEvidence(issue.id),
  }));
}
