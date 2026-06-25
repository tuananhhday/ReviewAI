/**
 * Service layer data flow:
 *
 *   backend API (with mock fallback) -> services -> API routes
 *                                          -> app route page files (Server Component)
 *
 * Each service returns a `ServiceResult<T>` carrying both the payload and the
 * `source` ('backend' | 'mock'). API routes surface this via the
 * `x-data-source` header so tests can tell live data from fallback.
 */

export { getDashboardData } from './dashboard';
export { getReviewsData } from './reviews';
export { getAlertsData } from './alerts';
export { getAnalysisOverviewData, getAnalysisStatus, runAnalysisJob } from './analysis';
export { getIssuesData } from './issues';
export { getRecommendationsData } from './recommendations';
export {
  createReviewImport,
  getImportBatchesData,
  type ReviewImportFormat,
  type ReviewImportPayload,
} from './imports';
export { getTrendMetricsData } from './trends';
export { getCompetitorsData } from './competitors';
export { getWorkspaceSettings } from './settings';
export {
  DATA_SOURCE_HEADER,
  jsonWithSource,
  type DataSource,
  type ServiceResult,
} from './data-source';
