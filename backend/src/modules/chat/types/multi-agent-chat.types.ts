export interface MultiAgentUser {
  user_id: string;
  role: string;
  organization_id: string | null;
}

export interface MultiAgentChatRequest {
  message: string;
  hotel_id: string;
  session_id?: string;
  user: MultiAgentUser;
  filters?: {
    platform?: string;
    aspect?: string;
    sentiment?: 'positive' | 'negative' | 'neutral';
    fromDate?: string;
    toDate?: string;
    ratingLt?: number;
    ratingGt?: number;
  };
  options?: {
    includeEvidence?: boolean;
    returnAgentTrace?: boolean;
    stream?: boolean;
  };
}

export interface MultiAgentEvidence {
  reviewId: string;
  platform: string;
  rating: number;
  reviewDate: string;
  quote: string;
  score: number;
}

export interface MultiAgentAction {
  title: string;
  priority: string;
  owner: string;
  reason: string;
  steps: string[];
}

export interface MultiAgentChatResponse {
  hotelId: string;
  hotelName: string;
  question: string;
  answer: string;
  intent: string;
  agentPath: string[];
  evidence: MultiAgentEvidence[];
  actions?: MultiAgentAction[];
  validation: {
    passed: boolean;
    confidence: number;
    warnings: string[];
  };
  traceId: string;
  latencyMs: number;
}
