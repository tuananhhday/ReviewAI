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
