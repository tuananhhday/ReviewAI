export type AiReviewInput = {
  id: string | number;
  text: string;
  rating?: number | null;
  language?: string | null;
  source?: string | null;
};

export type AnalyzeReviewBatchRequest = {
  hotel_id: string | number;
  reviews: AiReviewInput[];
};

export type AiAspectSentimentResult = {
  sentiment?: string;
  evidence?: string | null;
};

export type AiOperationalErrorResult = {
  has_error?: boolean;
  error_description?: string | null;
  aspect?: string | null;
  impact_score?: number | null;
};

export type AiReviewAnalysisResult = {
  review_id: string | number;
  normalized_text?: string;
  sanitized_text?: string;
  language?: {
    language_code?: string;
    language_name?: string;
  };
  rating?: number | null;
  source?: string | null;
  aspects?: Record<string, AiAspectSentimentResult>;
  negative_aspects?: string[];
  operational_error?: AiOperationalErrorResult;
  suggested_response?: string | null;
};

export type AiClusterItem = {
  feedback_id?: string;
  review_id?: string | number;
  error_description?: string;
  aspect?: string | null;
  impact_score?: number | null;
  sanitized_text?: string;
  language?: string;
};

export type AiClusterResult = {
  cluster_id?: string;
  cluster_name?: string;
  frequency?: number;
  average_impact?: number;
  priority_score?: number;
  items?: AiClusterItem[];
};

export type AiRecommendationResult = {
  cluster_id?: string;
  title?: string;
  priority_score?: number;
  recommendation?: string;
};

export type AnalyzeReviewBatchResponse = {
  hotel_id?: string | number;
  reviews?: AiReviewAnalysisResult[];
  clusters?: AiClusterResult[];
  recommendations?: AiRecommendationResult[];
  [key: string]: unknown;
};
