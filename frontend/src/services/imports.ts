import { simulateLatency } from '@/lib/api';
import { analysisJobs, importBatches } from '@/lib/demo-data';

export async function getImportBatchesData() {
  await simulateLatency();
  return importBatches;
}

export async function createReviewImport() {
  await simulateLatency();

  return {
    batch: importBatches[0],
    nextAnalysisJob: analysisJobs[0],
  };
}
