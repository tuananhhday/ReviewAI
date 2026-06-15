import { fetchBackend, getBackendHotelId, isBackendConfigured } from '@/lib/backend-api';
import { generateAssistantReply } from '@/lib/ai-assistant-mock';
import { backendResult, mockResult, type ServiceResult } from './data-source';

export interface ChatReply {
  text: string;
  topics?: string[];
  confidence?: number;
  evidence?: string[];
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
  const evidence: string[] = [];

  if (context.totalReviews != null) {
    evidence.push(`Tổng ${context.totalReviews} review, ${context.analyzedReviews ?? 0} đã phân tích.`);
  }
  if (context.averageRating != null) {
    evidence.push(`Rating trung bình chuẩn hóa: ${context.averageRating}.`);
  }
  for (const issue of toArray(context.topIssues).slice(0, 3)) {
    const row = issue as Record<string, unknown>;
    const name = row.clusterName ?? row.title;
    if (name) evidence.push(`Vấn đề: ${String(name)} (${String(row.severityLevel ?? 'n/a')}).`);
  }

  return {
    text: answer,
    topics: ['Dữ liệu khách sạn'],
    confidence: evidence.length > 0 ? 82 : 60,
    evidence: evidence.length > 0 ? evidence : undefined,
  };
}

function toArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
