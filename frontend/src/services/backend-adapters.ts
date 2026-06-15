import type {
  AnalysisJob,
  AnalysisJobStatus,
  ImportBatch,
  IssueCluster,
  ModelRun,
  PeriodType,
  PlatformCode,
  ProcessingStatus,
  PromptVersion,
  Recommendation,
  RecommendationStatus,
  ReviewIssueMapping,
  ReviewRecord,
  SeverityLevel,
  TrendMetric,
} from '@/types/schema';
import type { ReviewListItem } from '@/types/reviews';

type BackendRecord = Record<string, unknown>;

const fallbackDate = '1970-01-01T00:00:00.000Z';

export function toRecord(value: unknown): BackendRecord {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as BackendRecord)
    : {};
}

export function toArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export function mapBackendImportBatch(value: unknown): ImportBatch {
  const row = toRecord(value);

  return {
    id: stringValue(row.id),
    hotelId: stringValue(row.hotelId),
    platformId: toPlatformCode(row.platformId),
    sourceType: toSourceType(row.importType ?? row.sourceType),
    status: toImportStatus(row.status),
    totalRows: numberValue(row.totalRows),
    importedRows: numberValue(row.successRows ?? row.importedRows),
    createdAt: dateValue(row.createdAt),
  };
}

export function mapBackendReviewRecord(value: unknown): ReviewRecord {
  const row = toRecord(value);
  const platform = toRecord(row.platform);

  return {
    id: stringValue(row.id),
    hotelId: stringValue(row.hotelId),
    platformId: toPlatformCode(platform.name ?? row.platformId),
    importBatchId: optionalString(row.importBatchId),
    externalReviewId: stringValue(row.externalReviewId, stringValue(row.id)),
    author: stringValue(row.authorName ?? row.author, 'Anonymous'),
    originalRating: numberValue(row.originalRating),
    normalizedRating: numberValue(row.normalizedRating ?? row.originalRating),
    originalText: stringValue(row.reviewText ?? row.originalText),
    language: stringValue(row.language, 'unknown'),
    reviewDate: dateValue(row.reviewDate ?? row.createdAt),
    sourceUrl: stringValue(row.sourceUrl),
    processingStatus: toProcessingStatus(row.processingStatus),
  };
}

export function mapBackendReviewListItem(value: unknown): ReviewListItem {
  const record = mapBackendReviewRecord(value);

  return {
    id: record.id,
    platform: formatPlatform(record.platformId),
    author: record.author,
    rating: record.normalizedRating,
    sentiment: ratingToSentiment(record.normalizedRating),
    excerpt: record.originalText,
    createdAt: record.reviewDate,
    language: record.language,
  };
}

export function mapBackendIssue(value: unknown): IssueCluster {
  const row = toRecord(value);

  return {
    id: stringValue(row.id),
    hotelId: stringValue(row.hotelId),
    aspectId: stringValue(row.aspectId),
    title: stringValue(row.clusterName ?? row.title),
    summary: stringValue(row.clusterSummary ?? row.summary),
    severity: toSeverity(row.severityLevel ?? row.severity),
    reviewCount: numberValue(row.reviewCount),
    impactScore: numberValue(row.priorityScore ?? row.impactScore),
    recencyScore: numberValue(row.recencyScore),
    ratingImpactScore: numberValue(row.ratingImpactScore),
  };
}

export function mapBackendIssueEvidence(value: unknown): {
  mapping: ReviewIssueMapping;
  review?: ReviewRecord;
} {
  const row = toRecord(value);
  const review = row.review ? mapBackendReviewRecord(row.review) : undefined;

  return {
    mapping: {
      id: stringValue(row.id),
      reviewId: stringValue(row.reviewId),
      issueClusterId: stringValue(row.issueClusterId),
      modelRunId: stringValue(row.modelRunId),
      evidenceQuote: stringValue(row.evidenceQuote),
      similarityScore: numberValue(row.relevanceScore ?? row.similarityScore),
    },
    review,
  };
}

export function mapBackendRecommendation(value: unknown): Recommendation {
  const row = toRecord(value);
  const priority = stringValue(row.priorityLevel, 'medium');

  return {
    id: stringValue(row.id),
    hotelId: stringValue(row.hotelId),
    issueClusterId: optionalString(row.issueClusterId),
    insightId: optionalString(row.insightId),
    title: stringValue(row.title),
    owner: stringValue(row.ownerTeam ?? row.owner, 'Operations'),
    impactScore: normalizeScore(row.impactScore),
    urgencyScore: priorityToScore(priority),
    priorityScore: normalizeScore(row.impactScore) + priorityToScore(priority),
    expectedOutcome: stringValue(row.description ?? row.expectedOutcome),
    status: toRecommendationStatus(row.status),
  };
}

export function mapBackendTrendMetrics(
  values: unknown[],
  fallbackHotelId: string,
): TrendMetric[] {
  const metrics = new Map<string, TrendMetric>();

  for (const value of values) {
    const row = toRecord(value);
    const hotelId = stringValue(row.hotelId, fallbackHotelId);
    const periodStart = dateValue(row.periodStart).slice(0, 10);
    const periodEnd = dateValue(row.periodEnd ?? row.periodStart).slice(0, 10);
    const aspectId = optionalString(row.aspectId);
    const key = `${hotelId}:${aspectId ?? 'all'}:${periodStart}:${periodEnd}`;
    const current =
      metrics.get(key) ??
      createTrendMetric(row.id, hotelId, aspectId, periodStart, periodEnd, row.periodType);

    const metricName = stringValue(row.metricName).toLowerCase();
    const metricValue = numberValue(row.metricValue);

    if (metricName.includes('avg') || metricName.includes('rating')) {
      current.averageRating = metricValue;
    } else if (metricName.includes('review_count')) {
      current.reviewCount = metricValue;
    } else if (metricName.includes('positive')) {
      current.positivePercent = metricValue;
    } else if (metricName.includes('neutral')) {
      current.neutralPercent = metricValue;
    } else if (metricName.includes('negative')) {
      current.negativePercent = metricValue;
    }

    metrics.set(key, current);
  }

  return Array.from(metrics.values());
}

export function mapBackendDashboardTrends(
  value: unknown,
  fallbackHotelId: string,
): TrendMetric[] {
  const root = toRecord(value);
  return toArray(root.trends).map((item, index) => {
    const row = toRecord(item);
    const period = dateValue(row.date).slice(0, 10);

    return {
      id: `dashboard-trend-${fallbackHotelId}-${period || index}`,
      hotelId: fallbackHotelId,
      aspectId: undefined,
      periodType: 'day',
      periodStart: period,
      periodEnd: period,
      averageRating: numberValue(row.avgRating),
      positivePercent: 0,
      neutralPercent: 0,
      negativePercent: 0,
      reviewCount: numberValue(row.reviewCount),
    };
  });
}

export function mapBackendAnalysisJob(value: unknown): AnalysisJob {
  const row = toRecord(value);

  return {
    id: stringValue(row.id),
    hotelId: stringValue(row.hotelId),
    jobType: toJobType(row.jobType),
    status: toAnalysisStatus(row.status),
    totalReviews: numberValue(row.totalReviews),
    processedReviews: numberValue(row.processedReviews),
    failedReviews: numberValue(row.failedReviews),
    startedAt: dateValue(row.startedAt ?? row.createdAt),
    finishedAt: optionalDate(row.finishedAt),
  };
}

export function mapBackendModelRun(value: unknown): ModelRun {
  const row = toRecord(value);

  return {
    id: stringValue(row.id),
    analysisJobId: stringValue(row.analysisJobId),
    promptVersionId: stringValue(row.promptVersionId),
    modelName: stringValue(row.modelName, 'unknown'),
    task: toPromptTask(row.taskType ?? row.task),
    inputTokens: numberValue(row.inputTokens),
    outputTokens: numberValue(row.outputTokens),
    status: toAnalysisStatus(row.status),
    createdAt: dateValue(row.createdAt),
  };
}

export function mapBackendPromptVersion(value: unknown): PromptVersion {
  const row = toRecord(value);

  return {
    id: stringValue(row.id),
    task: toPromptTask(row.taskType ?? row.task),
    version: stringValue(row.version, 'v1'),
    status: row.isActive === false ? 'archived' : 'active',
  };
}

function createTrendMetric(
  id: unknown,
  hotelId: string,
  aspectId: string | undefined,
  periodStart: string,
  periodEnd: string,
  periodType: unknown,
): TrendMetric {
  return {
    id: stringValue(id, `trend-${hotelId}-${periodStart}`),
    hotelId,
    aspectId,
    periodType: toPeriodType(periodType),
    periodStart,
    periodEnd,
    averageRating: 0,
    positivePercent: 0,
    neutralPercent: 0,
    negativePercent: 0,
    reviewCount: 0,
  };
}

function stringValue(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'bigint') return String(value);
  if (value instanceof Date) return value.toISOString();
  return fallback;
}

function optionalString(value: unknown): string | undefined {
  const result = stringValue(value).trim();
  return result ? result : undefined;
}

function numberValue(value: unknown, fallback = 0): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function dateValue(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string' && value.trim()) return value;
  return fallbackDate;
}

function optionalDate(value: unknown): string | undefined {
  const result = dateValue(value);
  return result === fallbackDate ? undefined : result;
}

function normalizeScore(value: unknown): number {
  const score = numberValue(value);
  return score > 10 ? Math.round(score / 10) : score;
}

function priorityToScore(value: unknown): number {
  const normalized = stringValue(value).toLowerCase();
  if (normalized === 'critical') return 10;
  if (normalized === 'high') return 8;
  if (normalized === 'low') return 3;
  return 5;
}

function toPlatformCode(value: unknown): PlatformCode {
  const normalized = stringValue(value).toLowerCase();
  if (normalized.includes('booking')) return 'booking';
  if (normalized.includes('agoda')) return 'agoda';
  if (normalized.includes('trip')) return 'tripadvisor';
  return 'google';
}

function formatPlatform(code: PlatformCode): string {
  if (code === 'tripadvisor') return 'TripAdvisor';
  if (code === 'booking') return 'Booking';
  if (code === 'agoda') return 'Agoda';
  return 'Google';
}

function toSourceType(value: unknown): ImportBatch['sourceType'] {
  const normalized = stringValue(value).toLowerCase();
  if (normalized.includes('csv')) return 'csv';
  if (normalized.includes('api')) return 'api';
  return 'json';
}

function toImportStatus(value: unknown): ImportBatch['status'] {
  const normalized = stringValue(value).toLowerCase();
  if (normalized.includes('fail') || normalized.includes('error')) return 'failed';
  if (normalized.includes('valid')) return 'validated';
  if (normalized.includes('complete') || normalized.includes('import')) return 'imported';
  return 'uploaded';
}

function toProcessingStatus(value: unknown): ProcessingStatus {
  const normalized = stringValue(value).toLowerCase();
  if (normalized === 'normalized') return 'normalized';
  if (normalized === 'analyzed') return 'analyzed';
  if (normalized === 'needs_review') return 'needs_review';
  return 'imported';
}

function toSeverity(value: unknown): SeverityLevel {
  const normalized = stringValue(value).toLowerCase();
  if (normalized === 'critical') return 'critical';
  if (normalized === 'high') return 'high';
  if (normalized === 'low') return 'low';
  return 'medium';
}

function toRecommendationStatus(value: unknown): RecommendationStatus {
  const normalized = stringValue(value).toLowerCase();
  if (normalized === 'in_progress' || normalized === 'doing') return 'in_progress';
  if (normalized === 'done' || normalized === 'completed') return 'done';
  if (normalized === 'dismissed' || normalized === 'ignored') return 'dismissed';
  return 'new';
}

function toPeriodType(value: unknown): PeriodType {
  const normalized = stringValue(value).toLowerCase();
  if (normalized === 'weekly' || normalized === 'week') return 'week';
  if (normalized === 'monthly' || normalized === 'month') return 'month';
  return 'day';
}

function toAnalysisStatus(value: unknown): AnalysisJobStatus {
  const normalized = stringValue(value).toLowerCase();
  if (normalized === 'running') return 'running';
  if (normalized === 'completed' || normalized === 'success') return 'completed';
  if (normalized === 'failed' || normalized === 'error') return 'failed';
  return 'queued';
}

function toJobType(value: unknown): AnalysisJob['jobType'] {
  const normalized = stringValue(value).toLowerCase();
  if (normalized === 'backfill') return 'backfill';
  if (normalized === 'reanalysis') return 'reanalysis';
  return 'import_analysis';
}

function toPromptTask(value: unknown): PromptVersion['task'] {
  const normalized = stringValue(value).toLowerCase();
  if (normalized === 'language_detection') return 'language_detection';
  if (normalized === 'translation') return 'translation';
  if (normalized === 'aspect_extraction') return 'aspect_extraction';
  if (normalized === 'issue_clustering') return 'issue_clustering';
  if (normalized === 'recommendation') return 'recommendation';
  return 'sentiment_analysis';
}

function ratingToSentiment(rating: number): ReviewListItem['sentiment'] {
  if (rating >= 4) return 'positive';
  if (rating <= 2.5) return 'negative';
  return 'neutral';
}
