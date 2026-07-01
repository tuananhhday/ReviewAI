import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AnalyzeReviewBatchRequest,
  AnalyzeReviewBatchResponse,
} from './dto/analyze-review-batch.dto';
import { EmbeddingsResponse } from './dto/embeddings.dto';

type AiHealthResponse = {
  status?: string;
  env?: string;
  [key: string]: unknown;
};

type AiStatusResponse = {
  status?: string;
  agent?: string;
  [key: string]: unknown;
};

@Injectable()
export class AiClientService {
  private readonly defaultTimeoutMs = 10000;

  constructor(private readonly configService: ConfigService) {}

  getBaseUrl(): string {
    const configuredUrl = this.configService.get<string>('AI_SERVICE_URL');
    return (configuredUrl || 'http://localhost:5000').replace(/\/+$/, '');
  }

  health(): Promise<AiHealthResponse> {
    return this.getJson<AiHealthResponse>('/health');
  }

  status(): Promise<AiStatusResponse> {
    return this.getJson<AiStatusResponse>('/api/v1/status');
  }

  analyzeReviewBatch(
    payload: AnalyzeReviewBatchRequest,
  ): Promise<AnalyzeReviewBatchResponse> {
    return this.postJson<AnalyzeReviewBatchResponse>(
      '/api/v1/ai/analyze-review-batch',
      payload,
    );
  }

  embedTexts(texts: string[]): Promise<EmbeddingsResponse> {
    return this.postJson<EmbeddingsResponse>(
      '/api/v1/ai/embeddings',
      { texts },
      60000,
    );
  }

  chat(
    message: string,
    context = '',
    hotelId?: string,
    sessionId?: string,
  ): Promise<{ response: string; analysis?: string }> {
    return this.postJson<{ response: string; analysis?: string }>(
      '/api/v1/chat',
      { message, context, hotel_id: hotelId, session_id: sessionId },
      90000,
    );
  }

  async runMultiAgentChat(payload: any): Promise<any> {
    const startTime = Date.now();
    console.log(
      `[AI-CLIENT] Requesting Multi-Agent Chat for hotel_id: ${payload.hotel_id}`,
    );
    try {
      const response = await this.postJson<any>(
        '/api/v1/chat/multi-agent',
        payload,
        120000,
      );
      const latencyMs = Date.now() - startTime;
      console.log(
        `[AI-CLIENT] Multi-Agent Chat succeeded. Latency: ${latencyMs}ms`,
      );
      return response;
    } catch (error) {
      const latencyMs = Date.now() - startTime;
      console.error(
        `[AI-CLIENT] Multi-Agent Chat failed after ${latencyMs}ms: ${error.message}`,
      );
      throw error;
    }
  }

  async runSingleHotelAssistant(payload: any): Promise<any> {
    const startTime = Date.now();
    console.log(
      `[AI-CLIENT] Requesting Single Hotel Assistant for hotel_id: ${payload.hotel_id}`,
    );
    try {
      const response = await this.postJson<any>(
        '/api/v1/chat/single-hotel-assistant',
        payload,
        120000,
      );
      const latencyMs = Date.now() - startTime;
      console.log(
        `[AI-CLIENT] Single Hotel Assistant succeeded. Latency: ${latencyMs}ms`,
      );
      return response;
    } catch (error) {
      const latencyMs = Date.now() - startTime;
      console.error(
        `[AI-CLIENT] Single Hotel Assistant failed after ${latencyMs}ms: ${error.message}`,
      );
      throw error;
    }
  }

  private async getJson<T>(path: string): Promise<T> {
    return this.requestJson<T>(path, { method: 'GET' });
  }

  private async postJson<T>(
    path: string,
    body: unknown,
    timeoutMs = this.defaultTimeoutMs,
  ): Promise<T> {
    return this.requestJson<T>(
      path,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
      timeoutMs,
    );
  }

  private async requestJson<T>(
    path: string,
    init: RequestInit,
    timeoutMs = this.defaultTimeoutMs,
  ): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const url = `${this.getBaseUrl()}${path}`;

    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`AI service returned ${response.status}`);
      }

      return (await response.json()) as T;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'AI service request failed';
      throw new ServiceUnavailableException(message);
    } finally {
      clearTimeout(timeout);
    }
  }
}
