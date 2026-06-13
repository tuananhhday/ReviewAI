import { simulateLatency } from '@/lib/api';
import { analysisJobs, modelRuns, promptVersions } from '@/lib/demo-data';

export async function getAnalysisOverviewData() {
  await simulateLatency();
  return {
    jobs: analysisJobs,
    modelRuns,
    promptVersions,
  };
}

export async function runAnalysisJob() {
  await simulateLatency();
  return {
    job: analysisJobs[0],
    modelRuns,
  };
}

export async function getAnalysisStatus(jobId: string) {
  await simulateLatency();
  const job = analysisJobs.find((item) => item.id === jobId) ?? analysisJobs[0];
  const runs = modelRuns.filter((run) => run.analysisJobId === job.id);

  return {
    job,
    modelRuns: runs,
  };
}
