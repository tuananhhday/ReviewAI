export type ReviewSentiment = 'positive' | 'neutral' | 'negative';

export interface ReviewListItem {
  id: string;
  platform: string;
  author: string;
  rating: number;
  sentiment: ReviewSentiment;
  excerpt: string;
  createdAt: string;
  language: string;
}

export interface ReviewsData {
  total: number;
  items: ReviewListItem[];
}
