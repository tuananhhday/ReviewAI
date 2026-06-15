import { simulateLatency } from '@/lib/api';
import { fetchBackend, getBackendHotelId, isBackendConfigured } from '@/lib/backend-api';
import { analysisJobs, modelRuns, promptVersions } from '@/lib/demo-data';
import {
  mapBackendAnalysisJob,
  mapBackendModelRun,
  mapBackendPromptVersion,
  toArray,
} from './backend-adapters';
import { backendResult, mockResult } from './data-source';

export async function getAnalysisOverviewData() {
  const backendData = await getBackendAnalysisOverview();
  if (backendData) return backendResult(backendData);

  await simulateLatency();
  return mockResult({
    jobs: analysisJobs,
    modelRuns,
    promptVersions,
  });
}

export async function runAnalysisJob() {
  const hotelId = getBackendHotelId();

  if (isBackendConfigured() && hotelId) {
    try {
      await fetchBackend(`/api/pipeline/hotels/${hotelId}/run`, {
        method: 'POST',
        auth: true,
        timeoutMs: getPipelineTimeoutMs(),
      });

      const overview = await getBackendAnalysisOverview();
      if (overview) {
        return backendResult({
          job: overview.jobs[0] ?? analysisJobs[0],
          modelRuns: overview.modelRuns,
        });
      }
    } catch {
      // Fall through to deterministic mock data when backend is unavailable.
    }
  }

  await simulateLatency();
  return mockResult({
    job: analysisJobs[0],
    modelRuns,
  });
}

function getPipelineTimeoutMs(): number {
  const configured = Number(process.env.BACKEND_PIPELINE_TIMEOUT_MS ?? '');
  return Number.isFinite(configured) && configured > 0 ? configured : 180000;
}

export async function getAnalysisStatus(jobId: string) {
  const backendData = await getBackendAnalysisOverview();
  if (backendData) {
    const job = backendData.jobs.find((item) => item.id === jobId);
    if (job) {
      return backendResult({
        job,
        modelRuns: backendData.modelRuns.filter((run) => run.analysisJobId === job.id),
      });
    }
  }

  await simulateLatency();
  const job = analysisJobs.find((item) => item.id === jobId) ?? analysisJobs[0];
  const runs = modelRuns.filter((run) => run.analysisJobId === job.id);

  return mockResult({
    job,
    modelRuns: runs,
  });
}

async function getBackendAnalysisOverview() {
  const hotelId = getBackendHotelId();
  if (!isBackendConfigured() || !hotelId) return null;

  try {
    const rawJobs = await fetchBackend<unknown[]>(`/api/ai-ops/hotels/${hotelId}/jobs`, {
      auth: true,
    });
    const jobs = toArray(rawJobs).map(mapBackendAnalysisJob);
    const runGroups = await Promise.all(
      jobs.map((job) =>
        fetchBackend<unknown[]>(`/api/ai-ops/jobs/${job.id}/model-runs`, {
          auth: true,
        }).catch(() => []),
      ),
    );
    const rawPrompts = await fetchBackend<unknown[]>('/api/ai-ops/prompt-versions', {
      auth: true,
    }).catch(() => []);

    return {
      jobs,
      modelRuns: runGroups.flatMap((group) => toArray(group).map(mapBackendModelRun)),
      promptVersions: toArray(rawPrompts).map(mapBackendPromptVersion),
    };
  } catch {
    return null;
  }
}
