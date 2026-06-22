import { fetchBackend, getBackendHotelId, isBackendConfigured } from '@/lib/backend-api';
import { generateAssistantReply } from '@/lib/ai-assistant-mock';
import { backendResult, mockResult, type ServiceResult } from './data-source';
import type { SemanticReviewEvidence } from '@/types/schema';

export interface ChatReply {
  text: string;
  topics?: string[];
  confidence?: number;
  evidence?: string[];
  evidenceReviews?: SemanticReviewEvidence[];
  links?: { label: string; route: string }[];
}

interface BackendChatResponse {
  answer?: unknown;
  hotelName?: unknown;
  context?: {
    totalReviews?: unknown;
    analyzedReviews?: unknown;
    averageRating?: unknown;
    topIssues?: unknown;
    recommendations?: unknown;
    negativeReviews?: unknown;
    relevantReviews?: unknown;
    monthlyComparison?: unknown;
  };
}

export async function askAssistant(question: string): Promise<ServiceResult<ChatReply>> {
  const hotelId = getBackendHotelId();

  if (isBackendConfigured() && hotelId) {
    try {
      const data = await fetchBackend<BackendChatResponse>(`/api/chat/hotels/${hotelId}/ask`, {
        method: 'POST',
        auth: true,
        timeoutMs: 15000,
        body: JSON.stringify({ question }),
      });
      return backendResult(mapBackendChat(data));
    } catch {
      // Fall through to deterministic mock reply when backend is unavailable.
    }
  }

  const reply = generateAssistantReply(question);
  return mockResult(reply);
}

function mapBackendChat(data: BackendChatResponse): ChatReply {
  const answer = typeof data.answer === 'string' ? data.answer : 'Tôi đã đọc dữ liệu hiện có của khách sạn.';
  const context = data.context ?? {};
  const relevantReviews = toArray(context.relevantReviews).map(mapSemanticReviewEvidence);
  const negativeReviews = toArray(context.negativeReviews);
  const topIssues = toArray(context.topIssues);
  const recommendations = toArray(context.recommendations);
  const evidence: string[] = [];

  if (context.totalReviews != null) {
    evidence.push(`Tổng ${context.totalReviews} review, ${context.analyzedReviews ?? 0} đã phân tích.`);
  }
  if (context.averageRating != null) {
    evidence.push(`Rating trung bình chuẩn hóa: ${context.averageRating}.`);
  }
  for (const issue of topIssues.slice(0, 3)) {
    const row = issue as Record<string, unknown>;
    const name = row.clusterName ?? row.title;
    if (name) evidence.push(`Vấn đề: ${String(name)} (${String(row.severityLevel ?? 'n/a')}).`);
  }
  for (const review of relevantReviews.slice(0, 3)) {
    const rating = review.rating == null ? 'chưa có điểm' : `${review.rating}/10`;
    evidence.push(`Review liên quan ${review.score.toFixed(2)} · ${rating}: ${review.text}`);
  }

  return {
    text: answer,
    topics: buildTopics({ topIssues, recommendations, negativeReviews, relevantReviews }),
    confidence: confidenceFromContext({ evidence, relevantReviews, topIssues }),
    evidence: evidence.length > 0 ? evidence : undefined,
    evidenceReviews: relevantReviews.length > 0 ? relevantReviews : undefined,
    links: buildLinks({ topIssues, recommendations, negativeReviews, relevantReviews }),
  };
}

function toArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function mapSemanticReviewEvidence(value: unknown): SemanticReviewEvidence {
  const row = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};

  return {
    id: stringValue(row.id),
    score: numberValue(row.score),
    rating: nullableNumber(row.rating),
    title: nullableString(row.title),
    text: stringValue(row.text),
  };
}

function buildTopics(input: {
  topIssues: unknown[];
  recommendations: unknown[];
  negativeReviews: unknown[];
  relevantReviews: SemanticReviewEvidence[];
}) {
  const topics = ['Dữ liệu khách sạn'];
  if (input.relevantReviews.length > 0) topics.push('Review liên quan');
  if (input.topIssues.length > 0) topics.push('Vấn đề lặp lại');
  if (input.recommendations.length > 0) topics.push('Hành động ưu tiên');
  if (input.negativeReviews.length > 0) topics.push('Review tiêu cực');
  return topics;
}

function buildLinks(input: {
  topIssues: unknown[];
  recommendations: unknown[];
  negativeReviews: unknown[];
  relevantReviews: SemanticReviewEvidence[];
}) {
  const links: { label: string; route: string }[] = [];
  if (input.relevantReviews.length > 0 || input.negativeReviews.length > 0) {
    links.push({ label: 'Xem đánh giá', route: '/reviews' });
  }
  if (input.topIssues.length > 0) {
    links.push({ label: 'Vấn đề lặp lại', route: '/recurring-issues' });
  }
  if (input.recommendations.length > 0) {
    links.push({ label: 'Ưu tiên hành động', route: '/priorities' });
  }
  return links;
}

function confidenceFromContext(input: {
  evidence: string[];
  relevantReviews: SemanticReviewEvidence[];
  topIssues: unknown[];
}) {
  if (input.relevantReviews.length > 0 && input.topIssues.length > 0) return 88;
  if (input.evidence.length >= 3) return 82;
  if (input.evidence.length > 0) return 70;
  return 55;
}

function stringValue(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'bigint') return String(value);
  return fallback;
}

function nullableString(value: unknown): string | null {
  const result = stringValue(value).trim();
  return result ? result : null;
}

function numberValue(value: unknown, fallback = 0): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function nullableNumber(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return null;
  return numberValue(value);
}
