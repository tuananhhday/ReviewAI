export type PlatformCode = 'google' | 'booking' | 'agoda' | 'tripadvisor';
export type SentimentLabel = 'positive' | 'neutral' | 'negative';
export type ProcessingStatus = 'imported' | 'normalized' | 'analyzed' | 'needs_review';
export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';
export type RecommendationStatus = 'new' | 'in_progress' | 'done' | 'dismissed';
export type AnalysisJobStatus = 'queued' | 'running' | 'completed' | 'completed_with_errors' | 'failed';
export type PeriodType = 'day' | 'week' | 'month';
export type PipelineAnalysisMode = 'fastapi-ai-service' | 'rule-based-fallback' | 'unknown';
export type PipelineStepStatus = 'completed' | 'completed_with_errors' | 'failed' | 'running' | 'skipped' | 'unknown';

export interface Organization {
  id: string;
  name: string;
  plan: string;
  createdAt: string;
}

export interface Hotel {
  id: string;
  organizationId: string;
  name: string;
  city: string;
  country: string;
  starRating: number;
  status: 'active' | 'inactive';
}

export interface ReviewPlatform {
  id: PlatformCode;
  name: string;
  baseUrl: string;
  platformType: 'ota' | 'search' | 'social';
}

export interface HotelPlatformAccount {
  id: string;
  hotelId: string;
  platformId: PlatformCode;
  externalUrl: string;
  status: 'connected' | 'disconnected' | 'warning';
}

export interface ImportBatch {
  id: string;
  hotelId: string;
  platformId: PlatformCode;
  sourceType: 'csv' | 'json' | 'api';
  status: 'uploaded' | 'validated' | 'imported' | 'failed';
  totalRows: number;
  importedRows: number;
  createdAt: string;
}

export interface ReviewRecord {
  id: string;
  hotelId: string;
  platformId: PlatformCode;
  importBatchId?: string;
  externalReviewId: string;
  author: string;
  originalRating: number;
  normalizedRating: number;
  originalText: string;
  language: string;
  reviewDate: string;
  sourceUrl: string;
  processingStatus: ProcessingStatus;
}

export interface ReviewTranslation {
  id: string;
  reviewId: string;
  targetLanguage: string;
  translatedText: string;
  modelRunId: string;
}

export interface Aspect {
  id: string;
  code: string;
  name: string;
  description: string;
}

export interface ReviewAspect {
  id: string;
  reviewId: string;
  aspectId: string;
  quote: string;
  confidence: number;
  modelRunId: string;
}

export interface PromptVersion {
  id: string;
  task: 'language_detection' | 'translation' | 'aspect_extraction' | 'sentiment_analysis' | 'issue_clustering' | 'recommendation';
  version: string;
  status: 'active' | 'archived';
}

export interface AnalysisJob {
  id: string;
  hotelId: string;
  jobType: 'import_analysis' | 'backfill' | 'reanalysis';
  status: AnalysisJobStatus;
  totalReviews: number;
  processedReviews: number;
  failedReviews: number;
  startedAt: string;
  finishedAt?: string;
}

export interface ModelRun {
  id: string;
  analysisJobId: string;
  promptVersionId: string;
  modelName: string;
  task: PromptVersion['task'];
  inputTokens: number;
  outputTokens: number;
  status: AnalysisJobStatus;
  createdAt: string;
}

export interface SentimentResult {
  id: string;
  reviewAspectId: string;
  label: SentimentLabel;
  score: number;
  confidence: number;
  modelRunId: string;
  analyzedAt: string;
}

export interface IssueCluster {
  id: string;
  hotelId: string;
  aspectId: string;
  title: string;
  summary: string;
  severity: SeverityLevel;
  reviewCount: number;
  impactScore: number;
  recencyScore: number;
  ratingImpactScore: number;
  status: string;
}

export interface ReviewIssueMapping {
  id: string;
  reviewId: string;
  issueClusterId: string;
  modelRunId: string;
  evidenceQuote: string;
  similarityScore: number;
}

export interface Insight {
  id: string;
  hotelId: string;
  issueClusterId?: string;
  title: string;
  summary: string;
  confidence: number;
  createdAt: string;
}

export interface Recommendation {
  id: string;
  hotelId: string;
  issueClusterId?: string;
  insightId?: string;
  title: string;
  owner: string;
  impactScore: number;
  urgencyScore: number;
  priorityScore: number;
  expectedOutcome: string;
  status: RecommendationStatus;
}

export interface TrendMetric {
  id: string;
  hotelId: string;
  aspectId?: string;
  periodType: PeriodType;
  periodStart: string;
  periodEnd: string;
  averageRating: number;
  positivePercent: number;
  neutralPercent: number;
  negativePercent: number;
  reviewCount: number;
}

export interface PipelineStepSummary {
  id: string;
  label: string;
  status: PipelineStepStatus;
  total?: number;
  processed?: number;
  created?: number;
  generated?: number;
  failed?: number;
  error?: string;
  detail?: string;
}

export interface PipelineRunResult {
  hotelId: string;
  status: PipelineStepStatus;
  analysisMode: PipelineAnalysisMode;
  analysisJobId?: string;
  startedAt?: string;
  finishedAt?: string;
  durationMs?: number;
  steps: PipelineStepSummary[];
}

export interface SemanticReviewEvidence {
  id: string;
  score: number;
  rating: number | null;
  title?: string | null;
  text: string;
}
