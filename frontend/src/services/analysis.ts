import { simulateLatency } from '@/lib/api';
import { fetchBackend, getBackendHotelId, isBackendConfigured } from '@/lib/backend-api';
import { analysisJobs, modelRuns, promptVersions } from '@/lib/demo-data';
import {
  mapBackendAnalysisJob,
  mapBackendModelRun,
  mapBackendPipelineRun,
  mapBackendPromptVersion,
  toArray,
} from './backend-adapters';
import { backendResult, mockResult, type ServiceResult } from './data-source';
import type { AnalysisJob, ModelRun, PipelineRunResult, PromptVersion } from '@/types/schema';

export interface AspectSentimentMetric {
  name: string;
  positive: number;
  neutral: number;
  negative: number;
  score: number;
}

export interface AspectEvidence {
  aspect: string;
  confidence: number;
  reason: string;
  reviews: string[];
}

export interface AnalysisOverviewData {
  jobs: AnalysisJob[];
  modelRuns: ModelRun[];
  promptVersions: PromptVersion[];
  aspects: AspectSentimentMetric[];
  evidence: AspectEvidence[];
}

export interface AnalysisRunData {
  job: AnalysisJob;
  modelRuns: ModelRun[];
  pipeline: PipelineRunResult | null;
}

export async function getAnalysisOverviewData() {
  const backendData = await getBackendAnalysisOverview(15000);
  if (backendData) return backendResult(backendData);

  if (isBackendConfigured()) {
    throw new Error('Backend failed to return analysis overview data');
  }

  await simulateLatency();
  return mockResult({
    jobs: analysisJobs,
    modelRuns,
    promptVersions,
    aspects: [],
    evidence: [],
  });
}

export async function runAnalysisJob(): Promise<ServiceResult<AnalysisRunData>> {
  const hotelId = getBackendHotelId();

  if (isBackendConfigured() && hotelId) {
    try {
      const pipeline = mapBackendPipelineRun(
        await fetchBackend(`/api/pipeline/hotels/${hotelId}/run`, {
          method: 'POST',
          auth: true,
          timeoutMs: getPipelineTimeoutMs(),
        }),
      );

      const overview = await getBackendAnalysisOverview(15000);
      if (overview) {
        const job =
          overview.jobs.find((item) => item.id === pipeline.analysisJobId) ??
          overview.jobs[0] ??
          analysisJobs[0];
        return backendResult({
          job,
          modelRuns: overview.modelRuns.filter((run) => run.analysisJobId === job.id),
          pipeline,
        });
      }

      return backendResult({
        job: analysisJobs[0],
        modelRuns: [],
        pipeline,
      });
    } catch (error) {
      throw error;
    }
  }

  await simulateLatency();
  return mockResult({
    job: analysisJobs[0],
    modelRuns,
    pipeline: null,
  });
}

export async function generateReviewEmbeddings() {
  const hotelId = getBackendHotelId();

  if (isBackendConfigured() && hotelId) {
    try {
      const result = await fetchBackend(`/api/review-embeddings/hotels/${hotelId}/generate`, {
        method: 'POST',
        auth: true,
        timeoutMs: getPipelineTimeoutMs(),
      });

      return backendResult(result);
    } catch (error) {
      throw error;
    }
  }

  await simulateLatency();
  return mockResult({
    hotelId: hotelId ?? 'demo',
    totalReviews: 0,
    embeddingModel: null,
    generated: 0,
  });
}

function getPipelineTimeoutMs(): number {
  const configured = Number(process.env.BACKEND_PIPELINE_TIMEOUT_MS ?? '');
  return Number.isFinite(configured) && configured > 0 ? configured : 180000;
}

export async function getAnalysisStatus(jobId: string) {
  const backendData = await getBackendAnalysisOverview(15000);
  if (backendData) {
    const job = backendData.jobs.find((item) => item.id === jobId);
    if (job) {
      return backendResult({
        job,
        modelRuns: backendData.modelRuns.filter((run) => run.analysisJobId === job.id),
      });
    }
    if (isBackendConfigured()) {
      throw new Error(`Job ${jobId} not found in backend`);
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

async function getBackendAnalysisOverview(timeoutMs?: number): Promise<AnalysisOverviewData | null> {
  const hotelId = getBackendHotelId();
  if (!isBackendConfigured() || !hotelId) return null;

  try {
    const data = await fetchBackend<any>(`/api/ai-ops/hotels/${hotelId}/analysis-summary`, {
      auth: true,
      timeoutMs,
    });

    const jobs = toArray(data.jobs).map(mapBackendAnalysisJob);
    const modelRuns = toArray(data.modelRuns).map(mapBackendModelRun);
    const promptVersions = toArray(data.promptVersions).map(mapBackendPromptVersion);
    const aspects = toArray(data.aspects) as AspectSentimentMetric[];
    const evidence = toArray(data.evidence) as AspectEvidence[];

    return {
      jobs,
      modelRuns,
      promptVersions,
      aspects,
      evidence,
    };
  } catch (error) {
    throw error;
  }
}
