// TODO(contract-cleanup): legacy dashboard view-model service. Backend contract
// should expose normalized aggregate endpoints documented in docs/API_CONTRACT.md.
import { simulateLatency } from '@/lib/api';
import { fetchBackend, getBackendHotelId, isBackendConfigured } from '@/lib/backend-api';
import { mockDashboardData } from '@/lib/mock-data';
import type { DashboardData } from '@/types/dashboard';
import { mapBackendIssue, mapBackendReviewRecord, toArray, toRecord } from './backend-adapters';
import { backendResult, mockResult, type ServiceResult } from './data-source';

/**
 * Uses the hotel dashboard endpoint when the backend is configured, then falls
 * back to deterministic mock data when the backend is offline.
 */
export async function getDashboardData(): Promise<ServiceResult<DashboardData>> {
  const hotelId = getBackendHotelId();

  if (isBackendConfigured() && hotelId) {
    try {
      const data = await fetchBackend<unknown>(`/api/dashboard/hotels/${hotelId}`, {
        auth: true,
      });

      return backendResult(mapBackendDashboard(data));
    } catch {
      // Fall through to mock data when backend is unavailable.
    }
  }

  await simulateLatency();
  return mockResult(mockDashboardData);
}

function mapBackendDashboard(value: unknown): DashboardData {
  const root = toRecord(value);
  const overview = toRecord(root.overview);
  const issues = toArray(root.topIssues).map(mapBackendIssue);
  const reviews = toArray(root.latestReviews).map(mapBackendReviewRecord);

  const totalReviews = numberValue(overview.totalReviews);
  const analyzedReviews = numberValue(overview.analyzedReviews);
  const pendingReviews = numberValue(overview.pendingReviews);
  const openIssues = numberValue(overview.openIssues);
  const averageRating = numberValue(overview.averageNormalizedRating);

  return {
    metrics: [
      {
        iconKey: 'star',
        iconBg: 'bg-amber-50',
        iconColor: 'text-amber-500',
        label: 'Average rating',
        value: averageRating ? averageRating.toFixed(1) : '0.0',
        delta: 'From backend dashboard',
        trend: 'up',
      },
      {
        iconKey: 'message-square',
        iconBg: 'bg-indigo-50',
        iconColor: 'text-indigo-500',
        label: 'Total reviews',
        value: totalReviews.toLocaleString('vi-VN'),
        delta: `${analyzedReviews.toLocaleString('vi-VN')} analyzed`,
        trend: 'up',
      },
      {
        iconKey: 'smile',
        iconBg: 'bg-emerald-50',
        iconColor: 'text-emerald-500',
        label: 'Processed',
        value: totalReviews > 0 ? `${Math.round((analyzedReviews / totalReviews) * 100)}%` : '0%',
        delta: `${pendingReviews.toLocaleString('vi-VN')} pending`,
        trend: 'up',
      },
      {
        iconKey: 'alert-triangle',
        iconBg: 'bg-rose-50',
        iconColor: 'text-rose-500',
        label: 'Open issues',
        value: openIssues.toLocaleString('vi-VN'),
        delta: 'Issue clusters from backend',
        trend: openIssues > 0 ? 'down' : 'up',
      },
    ],
    aspects: issues.slice(0, 5).map((issue) => {
      const tone = toneForSeverity(issue.severity);

      return {
        name: issue.title || 'Issue cluster',
        score: clampScore(issue.impactScore || issue.reviewCount),
        colorClass: tone.color,
        bgClass: tone.bg,
      };
    }),
    issues: issues.slice(0, 3).map((issue) => {
      const tone = toneForSeverity(issue.severity);

      return {
        count: issue.reviewCount,
        title: issue.title,
        description: issue.summary,
        category: issue.severity,
        categoryBg: tone.categoryBg,
        categoryText: tone.categoryText,
      };
    }),
    reviews: reviews.slice(0, 3).map((review) => {
      const tone = platformTone(review.platformId);

      return {
        platform: formatPlatform(review.platformId),
        platformBg: tone.bg,
        platformText: tone.text,
        stars: Math.round(review.normalizedRating || review.originalRating),
        language: review.language.toUpperCase(),
        timeAgo: review.reviewDate.slice(0, 10),
        text: review.originalText,
        highlights: [],
      };
    }),
    actions: issues.slice(0, 4).map((issue) => {
      const tone = toneForSeverity(issue.severity);

      return {
        priority: issue.severity === 'critical' || issue.severity === 'high' ? 'high' : issue.severity,
        priorityLabel: issue.severity,
        text: issue.summary || issue.title,
        impact: `${Math.round(issue.impactScore || issue.reviewCount)} pts`,
        impactBg: tone.categoryBg,
        impactText: tone.categoryText,
      };
    }),
  };
}

function numberValue(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(10, value > 10 ? value / 10 : value));
}

function toneForSeverity(severity: string) {
  if (severity === 'critical' || severity === 'high') {
    return {
      color: 'bg-error',
      bg: 'bg-error/15',
      categoryBg: 'bg-rose-50',
      categoryText: 'text-rose-600',
    };
  }

  if (severity === 'low') {
    return {
      color: 'bg-primary-fixed-dim',
      bg: 'bg-primary-fixed-dim/15',
      categoryBg: 'bg-emerald-50',
      categoryText: 'text-emerald-600',
    };
  }

  return {
    color: 'bg-warning',
    bg: 'bg-warning/15',
    categoryBg: 'bg-amber-50',
    categoryText: 'text-amber-600',
  };
}

function platformTone(platformId: string) {
  if (platformId === 'booking') return { bg: 'bg-sky-50', text: 'text-sky-800' };
  if (platformId === 'agoda') return { bg: 'bg-rose-50', text: 'text-rose-600' };
  if (platformId === 'tripadvisor') return { bg: 'bg-emerald-50', text: 'text-emerald-600' };
  return { bg: 'bg-blue-50', text: 'text-blue-600' };
}

function formatPlatform(platformId: string): string {
  if (platformId === 'booking') return 'Booking';
  if (platformId === 'agoda') return 'Agoda';
  if (platformId === 'tripadvisor') return 'TripAdvisor';
  return 'Google';
}
