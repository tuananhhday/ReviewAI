/**
 * Service layer data flow:
 *
 *   mock data -> services -> API routes
 *                  -> app route page files (Server Component)
 *
 * When a real backend is added, keep UI/API signatures stable and swap services.
 */

export { getDashboardData } from './dashboard';
export { getReviewsData } from './reviews';
export { getAlertsData } from './alerts';
export { getAnalysisOverviewData, getAnalysisStatus, runAnalysisJob } from './analysis';
export { getIssuesData } from './issues';
export { getRecommendationsData } from './recommendations';
export { createReviewImport, getImportBatchesData } from './imports';
