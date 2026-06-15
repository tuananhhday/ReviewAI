import { simulateLatency } from '@/lib/api';
import { fetchBackend, getBackendHotelId, isBackendConfigured } from '@/lib/backend-api';
import { aspectCatalog, getIssueEvidence, issueClusters } from '@/lib/demo-data';
import type {
  Aspect,
  IssueCluster,
  ReviewIssueMapping,
  ReviewRecord,
} from '@/types/schema';
import {
  mapBackendIssue,
  mapBackendIssueEvidence,
  toArray,
} from './backend-adapters';
import { backendResult, mockResult, type ServiceResult } from './data-source';

export interface IssueEvidenceView {
  mapping: ReviewIssueMapping;
  review?: ReviewRecord;
}

export interface IssueView {
  issue: IssueCluster;
  aspect?: Aspect;
  evidence: IssueEvidenceView[];
}

export async function getIssuesData(): Promise<ServiceResult<IssueView[]>> {
  const hotelId = getBackendHotelId();

  if (isBackendConfigured() && hotelId) {
    try {
      const issues = toArray(
        await fetchBackend<unknown[]>(`/api/issues/hotels/${hotelId}`, {
          auth: true,
        }),
      ).map(mapBackendIssue);

      const evidenceGroups = await Promise.all(
        issues.map((issue) =>
          fetchBackend<unknown[]>(`/api/issues/${issue.id}/evidence`, {
            auth: true,
          }).catch(() => []),
        ),
      );

      return backendResult(
        issues.map((issue, index) => ({
          issue,
          aspect: undefined,
          evidence: toArray(evidenceGroups[index]).map(mapBackendIssueEvidence),
        })),
      );
    } catch {
      // Fall through to mock data when backend is unavailable.
    }
  }

  return mockResult(await buildMockIssues());
}

async function buildMockIssues() {
  await simulateLatency();

  return issueClusters.map((issue) => ({
    issue,
    aspect: aspectCatalog.find((aspect) => aspect.id === issue.aspectId),
    evidence: getIssueEvidence(issue.id),
  }));
}
