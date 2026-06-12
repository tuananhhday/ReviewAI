export interface Metric {
  iconKey: 'star' | 'message-square' | 'smile' | 'alert-triangle';
  iconBg: string;
  iconColor: string;
  label: string;
  value: string;
  delta: string;
  trend: 'up' | 'down';
}

export interface AspectSentiment {
  name: string;
  score: number;
  colorClass: string;
  bgClass: string;
}

export interface Issue {
  count: number;
  title: string;
  description: string;
  category: string;
  categoryBg: string;
  categoryText: string;
}

export interface Review {
  platform: string;
  platformBg: string;
  platformText: string;
  stars: number;
  language: string;
  timeAgo: string;
  text: string;
  highlights: string[];
}

export interface ActionItem {
  priority: 'high' | 'medium' | 'low';
  priorityLabel: string;
  text: string;
  impact: string;
  impactBg: string;
  impactText: string;
}

export interface DashboardData {
  metrics: Metric[];
  aspects: AspectSentiment[];
  issues: Issue[];
  reviews: Review[];
  actions: ActionItem[];
}
