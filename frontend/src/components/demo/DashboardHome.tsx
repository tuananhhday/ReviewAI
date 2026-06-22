'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Bot, MessageSquareReply, Star, TrendingUp } from 'lucide-react';
import {
  getIssueEvidence,
  insights,
  issueClusters,
  platformBadgeStyles,
  platformSummary,
  recommendationRecords,
  reviews,
  sentimentLabels,
  sentimentSummary,
  trendData,
  type Platform,
  type ReviewDemo,
  type Sentiment,
  type TimePoint,
  type TimeRange,
} from '@/lib/demo-data';
import type { ReviewListItem, ReviewsData } from '@/types/reviews';
import type { TrendMetric } from '@/types/schema';
import { BarChart, DonutChart, LineChart, StackedBarChart } from './DemoCharts';
import { DemoPageHeader } from './DemoPageHeader';
import { showFlashMessage } from '@/lib/ui-feedback';
import { KineticDotsLoader } from '@/components/ui/KineticDotsLoader';
// TODO(contract-cleanup): remove LegacyDashboardDemo after DemoViews.tsx is deleted.
import { DashboardDemo as LegacyDashboardDemo } from './DemoViews';

const rangeLabels: Record<TimeRange, string> = {
  '7d': '7 ngày',
  '30d': '30 ngày',
  '90d': '90 ngày',
};

const rangeSize: Record<TimeRange, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

const platformSet = new Set<Platform>(['Google', 'Booking', 'Agoda', 'TripAdvisor']);

function toPlatform(value: string): Platform {
  return platformSet.has(value as Platform) ? (value as Platform) : 'Google';
}

function mapListItemToReview(item: ReviewListItem): ReviewDemo {
  return {
    id: item.id,
    platform: toPlatform(item.platform),
    author: item.author,
    rating: item.rating,
    sentiment: item.sentiment,
    language: item.language,
    date: (item.createdAt ?? '').slice(0, 10),
    aspect: '',
    content: item.excerpt,
  };
}

function metricToPoint(metric: TrendMetric): TimePoint {
  const period = metric.periodStart ?? '';
  const label = period.length >= 10 ? `${period.slice(8, 10)}/${period.slice(5, 7)}` : period;
  return {
    label,
    rating: metric.averageRating,
    positive: metric.positivePercent,
    neutral: metric.neutralPercent,
    negative: metric.negativePercent,
    reviews: metric.reviewCount,
  };
}

const sentimentByLabel: Record<string, Sentiment> = {
  [sentimentLabels.positive]: 'positive',
  [sentimentLabels.neutral]: 'neutral',
  [sentimentLabels.negative]: 'negative',
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Tổng quan"
        title="Bảng điều khiển phân tích đánh giá"
        description="Theo dõi điểm đánh giá, cảm xúc khách hàng, nguồn đánh giá và các vấn đề nổi bật trên một màn hình làm việc."
      />
      {children}
    </div>
  );
}

function RangeControl({ value, onChange }: { value: TimeRange; onChange: (value: TimeRange) => void }) {
  return (
    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
      {(Object.keys(rangeLabels) as TimeRange[]).map((range) => (
        <button
          key={range}
          type="button"
          onClick={() => onChange(range)}
          className={cx(
            'rounded-md px-3 py-1.5 text-sm font-medium transition',
            value === range ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100',
          )}
        >
          {rangeLabels[range]}
        </button>
      ))}
    </div>
  );
}

function Card({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-950">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const dashboardEvidence = insights.map((insight) => {
  const proof = insight.issueClusterId
    ? getIssueEvidence(insight.issueClusterId).map(({ mapping, review }) => `${review?.id ?? mapping.reviewId}: ${mapping.evidenceQuote}`)
    : ['RV-1001: Nhân viên thân thiện, hỗ trợ nhanh.', 'RV-1007: Lễ tân xử lý yêu cầu đổi phòng rất nhanh.'];

  return {
    title: insight.title,
    confidence: Math.round(insight.confidence * 100),
    route: insight.issueClusterId ? '/recurring-issues' : '/reviews',
    proof,
  };
});

function StatCard({
  label,
  value,
  delta,
  icon,
  tone = 'positive',
  sparkline,
}: {
  label: string;
  value: string;
  delta: string;
  icon: React.ReactNode;
  tone?: 'positive' | 'alert';
  sparkline: string;
}) {
  return (
    <div
      className={cx(
        'rounded-lg border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md',
        tone === 'alert' ? 'border-red-200 bg-red-50/40' : 'border-slate-200',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{value}</p>
        </div>
        <div className={cx('rounded-lg p-2', tone === 'alert' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-800')}>
          {icon}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className={cx('text-sm font-semibold', tone === 'alert' ? 'text-red-700' : 'text-green-700')}>{delta}</p>
        <svg viewBox="0 0 84 28" className="h-7 w-20 shrink-0" aria-hidden="true">
          <path d={sparkline} fill="none" stroke={tone === 'alert' ? '#DC2626' : '#22C55E'} strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}

function ReviewList({
  items,
  onReportDepartment,
  onMarkResolved,
  resolvedIds,
}: {
  items: ReviewDemo[];
  onReportDepartment: (review: ReviewDemo) => void;
  onMarkResolved: (reviewId: string) => void;
  resolvedIds: Set<string>;
}) {
  if (!items.length) {
    return <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">Không có đánh giá phù hợp.</div>;
  }

  return (
    <div className="space-y-3">
      {items.map((review) => (
        <article
          key={review.id}
          className={cx(
            'rounded-lg border bg-white p-4',
            review.sentiment === 'negative' ? 'border-red-200 bg-red-50/40' : 'border-slate-200',
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-slate-950">{review.author}</p>
              <p className="text-xs text-slate-500">
                {review.date} - {review.language} - {review.aspect}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <span
                className="rounded-full px-2.5 py-1 text-xs font-semibold"
                style={platformBadgeStyles[review.platform]}
              >
                {review.platform}
              </span>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">{review.rating} sao</span>
              <span
                className={cx(
                  'rounded-full px-2.5 py-1 text-xs font-semibold',
                  review.sentiment === 'positive' && 'bg-green-100 text-green-800',
                  review.sentiment === 'neutral' && 'bg-amber-100 text-amber-800',
                  review.sentiment === 'negative' && 'bg-red-100 text-red-800',
                )}
              >
                {sentimentLabels[review.sentiment]}
              </span>
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-700">{review.content}</p>
          {review.issue && <p className="mt-2 text-xs font-medium text-red-700">Vấn đề: {review.issue}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/reviews/reply" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700">
              {review.sentiment === 'positive' ? 'Cảm ơn bằng AI' : 'Phản hồi AI'}
            </Link>
            <button
              type="button"
              onClick={() => onReportDepartment(review)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Báo cáo phòng ban
            </button>
            <button
              type="button"
              onClick={() => onMarkResolved(review.id)}
              disabled={resolvedIds.has(review.id)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {resolvedIds.has(review.id) ? 'Đã xử lý' : 'Đánh dấu xử lý'}
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

export function DashboardHome() {
  const [range, setRange] = useState<TimeRange>('7d');
  const [platform, setPlatform] = useState<string | undefined>();
  const [sentiment, setSentiment] = useState<string | undefined>();

  const [reviewItems, setReviewItems] = useState<ReviewDemo[]>([]);
  const [total, setTotal] = useState(0);
  const [issueCount, setIssueCount] = useState(0);
  const [recommendationCount, setRecommendationCount] = useState(0);
  const [backendTrend, setBackendTrend] = useState<TimePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [resolvedReviewIds, setResolvedReviewIds] = useState<Set<string>>(() => new Set());

  const reportDepartment = (review: ReviewDemo) => {
    showFlashMessage(`Đã gửi báo cáo phòng ban cho đánh giá của ${review.author}.`);
  };

  const markReviewResolved = (reviewId: string) => {
    setResolvedReviewIds((current) => new Set(current).add(reviewId));
    showFlashMessage('Đánh giá đã được đánh dấu là đã xử lý.');
  };

  useEffect(() => {
    let active = true;
    let fallbackHit = false;

    const reviewsTask = fetch('/api/reviews')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        return (await response.json()) as ReviewsData;
      })
      .then((data) => {
        if (!active) return;
        setReviewItems(data.items.map(mapListItemToReview));
        setTotal(data.total);
      })
      .catch(() => {
        fallbackHit = true;
        if (!active) return;
        setReviewItems(reviews);
        setTotal(reviews.length);
      });

    const issuesTask = fetch('/api/dashboard/issues')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        return (await response.json()) as unknown[];
      })
      .then((data) => active && setIssueCount(Array.isArray(data) ? data.length : 0))
      .catch(() => {
        fallbackHit = true;
        if (active) setIssueCount(issueClusters.length);
      });

    const recommendationsTask = fetch('/api/recommendations')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        return (await response.json()) as unknown[];
      })
      .then((data) => active && setRecommendationCount(Array.isArray(data) ? data.length : 0))
      .catch(() => {
        fallbackHit = true;
        if (active) setRecommendationCount(recommendationRecords.length);
      });

    const trendsTask = fetch('/api/dashboard/trends')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        return (await response.json()) as TrendMetric[];
      })
      .then((data) => {
        if (!active) return;
        const points = [...data]
          .sort((a, b) => (a.periodStart ?? '').localeCompare(b.periodStart ?? ''))
          .map(metricToPoint);
        setBackendTrend(points);
      })
      .catch(() => {
        fallbackHit = true;
      });

    Promise.allSettled([reviewsTask, issuesTask, recommendationsTask, trendsTask]).finally(() => {
      if (!active) return;
      setUsingFallback(fallbackHit);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const visibleReviews = reviewItems.filter((review) => {
    const platformMatch = !platform || review.platform === platform;
    const selectedSentiment = sentiment ? sentimentByLabel[sentiment] : undefined;
    const sentimentMatch = !selectedSentiment || review.sentiment === selectedSentiment;
    return platformMatch && sentimentMatch;
  });
  const actionableReviews = [...visibleReviews].sort((a, b) => {
    const weight = (review: ReviewDemo) => (review.sentiment === 'negative' ? 0 : review.sentiment === 'neutral' ? 1 : 2);
    return weight(a) - weight(b) || a.rating - b.rating;
  });
  const latestTrend = backendTrend.length > 0 ? backendTrend.slice(-rangeSize[range]) : trendData[range];
  const averageRating =
    reviewItems.length > 0
      ? (reviewItems.reduce((sum, review) => sum + review.rating, 0) / reviewItems.length).toFixed(1)
      : '0.0';
  const importedReviewCount = total;
  const positivePercent =
    reviewItems.length > 0
      ? Math.round((reviewItems.filter((review) => review.sentiment === 'positive').length / reviewItems.length) * 100)
      : 0;
  const platformSentiment = (['Google', 'Booking', 'Agoda', 'TripAdvisor'] as Platform[]).map((label) => {
    const source = reviewItems.filter((review) => review.platform === label);
    const total = source.length || 1;
    return {
      label,
      positive: Math.round((source.filter((review) => review.sentiment === 'positive').length / total) * 100),
      neutral: Math.round((source.filter((review) => review.sentiment === 'neutral').length / total) * 100),
      negative: Math.round((source.filter((review) => review.sentiment === 'negative').length / total) * 100),
    };
  });

  return (
    <PageFrame>
      {loading && (
        <KineticDotsLoader
          className="rounded-lg border border-blue-200 bg-blue-50/50"
          minHeight={180}
          message="Đang tải dữ liệu tổng quan..."
          delayedMessage="Đang tổng hợp review, insight và xu hướng mới nhất."
        />
      )}
      {!loading && usingFallback && (
        <section className="rounded-lg border border-amber-200 bg-amber-50/60 p-4 text-sm font-semibold text-amber-800">
          Một phần dữ liệu đang dùng nguồn mẫu (backend chưa sẵn sàng).
        </section>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Điểm trung bình" value={averageRating} delta="+0.2 so với kỳ trước" icon={<Star className="h-5 w-5" />} sparkline="M2 21 C12 18, 16 12, 25 15 S39 24, 48 16 S63 6, 82 8" />
        <StatCard label="Tổng đánh giá" value={importedReviewCount.toLocaleString('vi-VN')} delta={`${reviewItems.length} đánh giá đang hiển thị`} icon={<MessageSquareReply className="h-5 w-5" />} sparkline="M2 23 C11 20, 18 20, 25 16 S39 12, 47 14 S61 9, 82 5" />
        <StatCard label="Cảm xúc tích cực" value={`${positivePercent}%`} delta="Tỷ lệ đánh giá tích cực hiện tại" icon={<TrendingUp className="h-5 w-5" />} sparkline="M2 19 C13 11, 19 14, 27 12 S42 10, 51 9 S67 6, 82 4" />
        <StatCard label="Cần xử lý" value={String(issueCount)} delta={`${recommendationCount} hành động từ cụm vấn đề`} icon={<AlertTriangle className="h-5 w-5" />} tone="alert" sparkline="M2 8 C12 10, 17 18, 27 14 S42 7, 52 12 S67 22, 82 18" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <div className="space-y-6">
          <Card title="Điểm đánh giá theo thời gian" action={<RangeControl value={range} onChange={setRange} />}>
            <LineChart
              points={latestTrend.map((item) => ({ label: item.label, value: item.rating, secondary: Math.max(1, item.rating - 0.18) }))}
              color="#059669"
              secondaryColor="#94a3b8"
              valueFormatter={(value) => `${value.toFixed(1)} sao`}
              primaryLabel="Kỳ hiện tại"
              secondaryLabel="So sánh trước"
            />
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-2">
                <span className="h-1 w-6 rounded-full bg-teal-700" />
                Kỳ hiện tại
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1 w-6 rounded-full border-t-2 border-dashed border-slate-400" />
                So sánh trước
              </span>
            </div>
          </Card>

          <Card
            title="Đánh giá cần xử lý gấp"
            action={
              (platform || sentiment) && (
                <button
                  type="button"
                  onClick={() => {
                    setPlatform(undefined);
                    setSentiment(undefined);
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Xóa lọc
                </button>
              )
            }
          >
            <ReviewList
              items={actionableReviews.slice(0, 4)}
              onReportDepartment={reportDepartment}
              onMarkResolved={markReviewResolved}
              resolvedIds={resolvedReviewIds}
            />
          </Card>

          <div className="rounded-lg border border-emerald-100 bg-emerald-50/70 p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white">
                <Bot className="h-7 w-7" />
              </div>
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <h2 className="text-base font-semibold text-emerald-950">AI nhận xét tuần này</h2>
                  <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Độ chắc chắn 81%</span>
                </div>
                <p className="text-sm leading-6 text-emerald-900/80">
                  Mức độ hài lòng chung đã cải thiện nhờ thái độ phục vụ tại sảnh chính. Tuy nhiên nhóm đánh giá về giá trị tương xứng đang giảm do phàn nàn chi phí dịch vụ đi kèm.
                </p>
              </div>
            </div>
          </div>

          <Card title="Bằng chứng phía sau insight AI">
            <div className="space-y-3">
              {dashboardEvidence.map((item) => (
                <article key={item.title} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-950">{item.title}</h3>
                      <p className="mt-1 text-xs font-semibold text-emerald-700">AI tự đánh giá {item.confidence}%</p>
                    </div>
                    <Link href={item.route} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                      Mở ngữ cảnh
                    </Link>
                  </div>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-600">
                    {item.proof.map((proof) => (
                      <li key={proof}>{proof}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Cảm xúc theo nền tảng">
            <StackedBarChart data={platformSentiment} />
            <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-green-500" />Tích cực</span>
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-amber-400" />Trung tính</span>
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-red-600" />Tiêu cực</span>
            </div>
          </Card>

          <Card title="Đánh giá theo nền tảng">
            <BarChart data={platformSummary(reviewItems)} activeLabel={platform} onSelect={setPlatform} />
          </Card>

          <Card title="Tỷ lệ cảm xúc">
            <DonutChart data={sentimentSummary(reviewItems)} activeLabel={sentiment} onSelect={setSentiment} />
          </Card>
        </div>
      </div>
    </PageFrame>
  );
}

export { LegacyDashboardDemo };
