'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Eye,
  Flag,
  Search,
  Send,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  getReviewAspectAnalysis,
  reviewRecords,
  reviews,
  sentimentLabels,
  type Platform,
  type ReviewDemo,
  type Sentiment,
} from '@/lib/demo-data';
import type { ReviewListItem, ReviewsData } from '@/types/reviews';
import { DemoPageHeader } from './DemoPageHeader';
import { showFlashMessage } from '@/lib/ui-feedback';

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

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

const platformOptions: Array<'all' | Platform> = ['all', 'Google', 'Booking', 'Agoda', 'TripAdvisor'];
const sentimentOptions: Array<'all' | Sentiment> = ['all', 'positive', 'neutral', 'negative'];

const platformLabel: Record<'all' | Platform, string> = {
  all: 'Tất cả nền tảng',
  Google: 'Google',
  Booking: 'Booking',
  Agoda: 'Agoda',
  TripAdvisor: 'TripAdvisor',
};

const sentimentOptionLabel: Record<'all' | Sentiment, string> = {
  all: 'Tất cả sentiment',
  positive: 'Tích cực',
  neutral: 'Trung tính',
  negative: 'Tiêu cực',
};

const platformBadgeClass: Record<Platform, string> = {
  Google: 'bg-blue-50 text-blue-700',
  Booking: 'bg-sky-50 text-sky-800',
  Agoda: 'bg-rose-50 text-rose-700',
  TripAdvisor: 'bg-emerald-50 text-emerald-700',
};

const sentimentBadgeClass: Record<Sentiment, string> = {
  positive: 'bg-emerald-50 text-emerald-700',
  neutral: 'bg-amber-50 text-amber-700',
  negative: 'bg-rose-50 text-rose-700',
};

function reviewConfidence(review: ReviewDemo) {
  if (review.sentiment === 'negative' && review.issue) return 58;
  if (review.sentiment === 'neutral') return 66;
  return 86;
}

function reviewQueueScore(review: ReviewDemo) {
  const sentimentScore = review.sentiment === 'negative' ? 40 : review.sentiment === 'neutral' ? 20 : 5;
  const ratingScore = Math.max(0, 6 - review.rating) * 8;
  const uncertaintyScore = 100 - reviewConfidence(review);
  return sentimentScore + ratingScore + uncertaintyScore;
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cx('rounded-lg border border-slate-200 bg-white p-5 shadow-sm', className)}>{children}</section>;
}

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cx('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold', className)}>{children}</span>;
}

function ReviewMetaBadges({ review }: { review: ReviewDemo }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge className={platformBadgeClass[review.platform]}>{review.platform}</Badge>
      <Badge className={sentimentBadgeClass[review.sentiment]}>{sentimentLabels[review.sentiment]}</Badge>
      <Badge className="bg-amber-50 text-amber-700">{review.rating} sao</Badge>
    </div>
  );
}

function ReviewCard({
  review,
  selected,
  status,
  onSelect,
  onApprove,
  onReportDepartment,
  onMarkResolved,
  resolved,
}: {
  review: ReviewDemo;
  selected?: boolean;
  status?: string;
  onSelect?: (review: ReviewDemo) => void;
  onApprove?: (review: ReviewDemo) => void;
  onReportDepartment?: (review: ReviewDemo) => void;
  onMarkResolved?: (reviewId: string) => void;
  resolved?: boolean;
}) {
  const confidence = reviewConfidence(review);
  const normalized = reviewRecords.find((item) => item.id === review.id);
  const aspectAnalysis = getReviewAspectAnalysis(review.id);
  return (
    <article
      className={cx(
        'rounded-lg border bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-sm',
        selected ? 'border-emerald-300 ring-4 ring-emerald-50' : 'border-slate-200',
        review.sentiment === 'negative' && !selected && 'border-rose-200 bg-rose-50/40',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <button type="button" onClick={() => onSelect?.(review)} className="min-w-0 text-left">
          <p className="font-semibold text-slate-950">{review.author}</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {review.date} · {review.language} · {normalized?.processingStatus ?? 'imported'}
          </p>
        </button>
        <ReviewMetaBadges review={review} />
      </div>
      <button type="button" onClick={() => onSelect?.(review)} className="mt-3 block text-left text-sm leading-6 text-slate-700">
        {review.content}
      </button>
      {aspectAnalysis.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {aspectAnalysis.map(({ reviewAspect, aspect, sentiment }) => (
            <Badge
              key={reviewAspect.id}
              className={sentiment?.label === 'negative' ? 'bg-rose-50 text-rose-700' : sentiment?.label === 'neutral' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}
            >
              {aspect?.name ?? review.aspect} · {Math.round(reviewAspect.confidence * 100)}%
            </Badge>
          ))}
        </div>
      )}
      {review.issue && <p className="mt-2 text-xs font-semibold text-rose-700">Vấn đề: {review.issue}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Badge className={confidence < 70 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}>
          AI chắc chắn {confidence}%
        </Badge>
        <Badge className={status === 'Đã duyệt' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}>
          {status ?? 'Chờ duyệt'}
        </Badge>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href={`/reviews/reply?review=${review.id}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700">
          <Bot className="h-3.5 w-3.5" />
          {review.sentiment === 'positive' ? 'Cảm ơn bằng AI' : 'Phản hồi AI'}
        </Link>
        <button
          type="button"
          onClick={() => onReportDepartment?.(review)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Flag className="h-3.5 w-3.5" />
          Báo cáo phòng ban
        </button>
        <button
          type="button"
          onClick={() => onMarkResolved?.(review.id)}
          disabled={resolved}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ClipboardCheck className="h-3.5 w-3.5" />
          {resolved ? 'Đã xử lý' : 'Đánh dấu xử lý'}
        </button>
        <button type="button" onClick={() => onApprove?.(review)} className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Duyệt hàng đợi
        </button>
      </div>
    </article>
  );
}

function makeReply(review: ReviewDemo, tone = 'Chuyên nghiệp', language = 'Theo ngôn ngữ đánh giá') {
  const issue = review.issue ?? review.aspect.toLowerCase();
  const greeting = language === 'English' ? `Dear ${review.author},` : `Xin chào ${review.author},`;
  const closing =
    language === 'English'
      ? 'We appreciate your feedback and hope to welcome you back with a better experience.'
      : 'Chúng tôi trân trọng góp ý này và hy vọng có cơ hội chào đón quý khách quay lại với trải nghiệm tốt hơn.';

  if (language === 'English') {
    if (review.sentiment === 'positive') {
      return `${greeting} thank you for sharing your positive review. We are delighted that ${review.aspect.toLowerCase()} met your expectations. ${closing}`;
    }
    return `${greeting} thank you for sharing your feedback. We sincerely apologize that your experience related to ${issue} did not meet expectations. Our operations team has recorded this issue and will prioritize improvements. ${closing}`;
  }

  if (review.sentiment === 'positive') {
    return `${greeting} cảm ơn quý khách đã dành thời gian chia sẻ đánh giá tích cực. Chúng tôi rất vui khi trải nghiệm về ${review.aspect.toLowerCase()} đáp ứng kỳ vọng của quý khách. ${closing}`;
  }

  if (tone === 'Ngắn gọn') {
    return `${greeting} chúng tôi rất tiếc vì trải nghiệm liên quan đến ${issue} chưa đáp ứng kỳ vọng. Đội ngũ vận hành đã ghi nhận và sẽ ưu tiên khắc phục. ${closing}`;
  }

  if (tone === 'Xin lỗi và khắc phục') {
    return `${greeting} chúng tôi thành thật xin lỗi vì trải nghiệm liên quan đến ${issue} chưa đạt tiêu chuẩn của resort. Phản hồi này đã được chuyển đến bộ phận phụ trách để rà soát nguyên nhân, xử lý ưu tiên và theo dõi kết quả. ${closing}`;
  }

  return `${greeting} cảm ơn quý khách đã chia sẻ phản hồi. Chúng tôi thành thật xin lỗi vì trải nghiệm liên quan đến ${issue} chưa đáp ứng kỳ vọng. Đội ngũ vận hành đã ghi nhận thông tin này và sẽ ưu tiên xử lý để cải thiện trải nghiệm trong lần lưu trú tiếp theo. ${closing}`;
}

export function ReviewsHome() {
  const [allReviews, setAllReviews] = useState<ReviewDemo[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usingFallback, setUsingFallback] = useState(false);

  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState<'all' | Platform>('all');
  const [sentiment, setSentiment] = useState<'all' | Sentiment>('all');
  const [rating, setRating] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [queueStatus, setQueueStatus] = useState<Record<string, string>>({});
  const [resolvedIds, setResolvedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let active = true;

    const applyReviews = (mapped: ReviewDemo[], totalCount: number, fallback: boolean) => {
      if (!active) return;
      setAllReviews(mapped);
      setTotal(totalCount);
      setUsingFallback(fallback);
      setQueueStatus(
        Object.fromEntries(
          mapped.map((review) => [review.id, review.sentiment === 'positive' ? 'Tự động' : 'Chờ duyệt']),
        ),
      );
      setSelectedId(
        (prev) =>
          prev ?? (mapped.find((review) => review.sentiment === 'negative')?.id ?? mapped[0]?.id ?? null),
      );
    };

    fetch('/api/reviews')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        return (await response.json()) as ReviewsData;
      })
      .then((data) => {
        applyReviews(data.items.map(mapListItemToReview), data.total, false);
        setError(null);
      })
      .catch(() => {
        applyReviews(reviews, reviews.length, true);
        setError('Không tải được dữ liệu trực tiếp, đang hiển thị dữ liệu mẫu.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(
    () =>
      allReviews.filter((review) => {
        const text = `${review.author} ${review.content} ${review.issue ?? ''} ${review.aspect}`.toLowerCase();
        const textMatch = text.includes(query.toLowerCase());
        const platformMatch = platform === 'all' || review.platform === platform;
        const sentimentMatch = sentiment === 'all' || review.sentiment === sentiment;
        const ratingMatch = rating === 'all' || review.rating >= Number(rating);
        return textMatch && platformMatch && sentimentMatch && ratingMatch;
      }),
    [allReviews, query, platform, sentiment, rating],
  );

  const selected = allReviews.find((review) => review.id === selectedId) ?? null;
  const negativeCount = allReviews.filter((review) => review.sentiment === 'negative').length;
  const unresolvedCount = allReviews.filter((review) => review.issue).length;
  const queueItems = [...filtered].sort((a, b) => reviewQueueScore(b) - reviewQueueScore(a));
  const pendingCount = Object.values(queueStatus).filter((status) => status === 'Chờ duyệt').length;
  const importedReviewCount = total;

  const approveReview = (review: ReviewDemo) => {
    setQueueStatus((current) => ({ ...current, [review.id]: 'Đã duyệt' }));
  };

  const approveVisible = () => {
    setQueueStatus((current) => ({
      ...current,
      ...Object.fromEntries(queueItems.slice(0, 5).map((review) => [review.id, 'Đã duyệt'])),
    }));
  };

  const reportDepartment = (review: ReviewDemo) => {
    showFlashMessage(`Đã gửi báo cáo phòng ban cho đánh giá của ${review.author}.`);
  };

  const markResolved = (reviewId: string) => {
    setResolvedIds((current) => new Set(current).add(reviewId));
    showFlashMessage('Đánh giá đã được đánh dấu là đã xử lý.');
  };

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Kho đánh giá"
        title="Quản lý đánh giá tập trung"
        description="Tìm kiếm, phân loại và xử lý đánh giá từ Google, Booking, Agoda và TripAdvisor trong một không gian vận hành."
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/reviews/import" className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <Upload className="h-4 w-4" />
              Nhập đánh giá
            </Link>
            <Link href="/reviews/reply" className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800">
              <Sparkles className="h-4 w-4" />
              Mở trình phản hồi AI
            </Link>
          </div>
        }
      />

      {loading && (
        <Card className="border-blue-200 bg-blue-50/50">
          <p className="text-sm font-semibold text-blue-700">Đang tải đánh giá từ hệ thống…</p>
        </Card>
      )}
      {!loading && error && (
        <Card className="border-amber-200 bg-amber-50/60">
          <p className="text-sm font-semibold text-amber-800">{error}</p>
        </Card>
      )}
      {!loading && !error && usingFallback && (
        <Card className="border-amber-200 bg-amber-50/60">
          <p className="text-sm font-semibold text-amber-800">Đang hiển thị dữ liệu mẫu (backend chưa sẵn sàng).</p>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-sm font-medium text-slate-500">Tổng đánh giá</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{importedReviewCount.toLocaleString('vi-VN')}</p>
          <p className="mt-2 text-sm font-semibold text-emerald-700">{allReviews.length} đánh giá đang hiển thị</p>
        </Card>
        <Card className="border-rose-200 bg-rose-50/40">
          <p className="text-sm font-medium text-slate-500">Tiêu cực</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{negativeCount}</p>
          <p className="mt-2 text-sm font-semibold text-rose-700">Cần phản hồi trong 24h</p>
        </Card>
        <Card>
          <p className="text-sm font-medium text-slate-500">Có vấn đề vận hành</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{unresolvedCount}</p>
          <p className="mt-2 text-sm font-semibold text-amber-700">Chờ phân công xử lý</p>
        </Card>
        <Card>
          <p className="text-sm font-medium text-slate-500">Chờ duyệt AI</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{pendingCount}</p>
          <p className="mt-2 text-sm font-semibold text-blue-700">Ưu tiên mục có độ chắc chắn thấp</p>
        </Card>
      </div>

      <Card>
        <div className="grid gap-3 lg:grid-cols-[1fr_170px_170px_140px]">
          <label className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm theo nội dung, tác giả, vấn đề"
              className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            />
          </label>
          <select value={platform} onChange={(event) => setPlatform(event.target.value as 'all' | Platform)} className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100">
            {platformOptions.map((option) => (
              <option key={option} value={option}>{platformLabel[option]}</option>
            ))}
          </select>
          <select value={sentiment} onChange={(event) => setSentiment(event.target.value as 'all' | Sentiment)} className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100">
            {sentimentOptions.map((option) => (
              <option key={option} value={option}>{sentimentOptionLabel[option]}</option>
            ))}
          </select>
          <select value={rating} onChange={(event) => setRating(event.target.value)} className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100">
            <option value="all">Mọi điểm</option>
            <option value="4">Từ 4 sao</option>
            <option value="3">Từ 3 sao</option>
            <option value="2">Từ 2 sao</option>
          </select>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.55fr)]">
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-950">Hàng đợi đánh giá cần duyệt ({queueItems.length})</h2>
              <p className="mt-1 text-sm text-slate-500">AI đưa đánh giá rủi ro cao hoặc độ chắc chắn thấp lên trước để con người kiểm tra.</p>
            </div>
            <button type="button" onClick={approveVisible} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Duyệt 5 mục đầu</button>
          </div>
          <div className="space-y-3">
            {queueItems.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                selected={selected?.id === review.id}
                status={queueStatus[review.id]}
                onSelect={(item) => setSelectedId(item.id)}
                onApprove={approveReview}
                onReportDepartment={reportDepartment}
                onMarkResolved={markResolved}
                resolved={resolvedIds.has(review.id)}
              />
            ))}
            {!loading && queueItems.length === 0 && (
              <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
                Không có đánh giá nào khớp bộ lọc hiện tại.
              </p>
            )}
          </div>
        </Card>

        <Card className="xl:sticky xl:top-24">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-950">Chi tiết đánh giá</h2>
              <p className="mt-1 text-sm text-slate-500">Chọn đánh giá để xem ngữ cảnh và hành động.</p>
            </div>
            {selected && <ReviewMetaBadges review={selected} />}
          </div>
          {selected ? (
            <>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="font-semibold text-slate-950">{selected.author}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {[selected.date, selected.language, selected.aspect].filter(Boolean).join(' · ')}
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-700">{selected.content}</p>
                {selected.issue && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">Vấn đề: {selected.issue}</p>}
              </div>
              <div className="mt-4 grid gap-2">
                <Link href={`/reviews/reply?review=${selected.id}`} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
                  <Bot className="h-4 w-4" />
                  Phản hồi nhanh bằng AI
                </Link>
                <button
                  type="button"
                  onClick={() => selected && reportDepartment(selected)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Flag className="h-4 w-4" />
                  Báo cáo phòng ban
                </button>
                <button
                  type="button"
                  onClick={() => selected && markResolved(selected.id)}
                  disabled={!selected || resolvedIds.has(selected.id)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {selected && resolvedIds.has(selected.id) ? 'Đã xử lý' : 'Đánh dấu đã xử lý'}
                </button>
              </div>
            </>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
              {loading ? 'Đang tải đánh giá…' : 'Chọn một đánh giá để xem chi tiết.'}
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}

export function ReviewReplyHome() {
  const searchParams = useSearchParams();
  const initialReviewId =
    searchParams.get('review') ?? reviews.find((review) => review.sentiment === 'negative')?.id ?? reviews[0].id;
  const [selectedId, setSelectedId] = useState(initialReviewId);
  const selected = reviews.find((review) => review.id === selectedId) ?? reviews[0];
  const [tone, setTone] = useState('Chuyên nghiệp');
  const [language, setLanguage] = useState('Theo ngôn ngữ đánh giá');
  const [reply, setReply] = useState(() => makeReply(selected, tone, language));
  const [stage, setStage] = useState<'draft' | 'preview' | 'sent'>('draft');
  const [approved, setApproved] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);

  const chooseReview = (review: ReviewDemo) => {
    setSelectedId(review.id);
    setReply(makeReply(review, tone, language));
    setStage('draft');
    setApproved(false);
    setDraftSaved(false);
  };

  const regenerateReply = (nextTone = tone, nextLanguage = language) => {
    setReply(makeReply(selected, nextTone, nextLanguage));
    setStage('draft');
    setApproved(false);
    setDraftSaved(false);
  };

  const shortenReply = () => {
    const firstSentence = reply.split('. ')[0] ?? reply;
    setReply(`${firstSentence.replace(/\.$/, '')}. Chúng tôi đã ghi nhận và sẽ ưu tiên xử lý.`);
    setStage('draft');
    setApproved(false);
  };

  const expandReply = () => {
    setReply(
      `${reply}\n\nBộ phận phụ trách sẽ rà soát nguyên nhân, cập nhật hướng xử lý nội bộ và theo dõi phản hồi tiếp theo từ quý khách.`,
    );
    setStage('draft');
    setApproved(false);
  };

  const previewReply = () => {
    setStage('preview');
    setApproved(false);
  };

  const sendReply = () => {
    if (!approved) return;
    setStage('sent');
  };

  const workflowSteps = [
    { id: 'draft', label: 'Soạn nháp' },
    { id: 'preview', label: 'Xem trước & duyệt' },
    { id: 'sent', label: 'Gửi mô phỏng' },
  ];
  const currentStepIndex = stage === 'draft' ? 0 : stage === 'preview' ? 1 : 2;

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Phản hồi AI"
        title="Duyệt phản hồi đánh giá bằng AI"
        description="AI chỉ soạn nháp. Người dùng phải xem trước, xác nhận nội dung và bấm gửi mô phỏng trước khi phản hồi rời khỏi ReviewAI."
        action={
          <Link href="/reviews" className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Quay lại danh sách
          </Link>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(320px,0.85fr)_minmax(0,1.15fr)]">
        <div className="space-y-4">
          <Card>
            <h2 className="text-base font-semibold text-slate-950">Luồng kiểm soát</h2>
            <div className="mt-4 grid gap-3">
              {workflowSteps.map((step, index) => (
                <div
                  key={step.id}
                  className={cx(
                    'flex items-center gap-3 rounded-lg border px-3 py-2 text-sm font-semibold',
                    index <= currentStepIndex
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-500',
                  )}
                >
                  <span
                    className={cx(
                      'flex h-7 w-7 items-center justify-center rounded-full text-xs',
                      index <= currentStepIndex ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-500',
                    )}
                  >
                    {index < currentStepIndex ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                  </span>
                  {step.label}
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-slate-950">Đánh giá nguồn</h2>
            <p className="mt-1 text-sm text-slate-500">Chọn đánh giá cần phản hồi.</p>
            <div className="mt-4 space-y-3">
              {reviews.slice(0, 6).map((review) => (
                <button
                  key={review.id}
                  type="button"
                  onClick={() => chooseReview(review)}
                  className={cx(
                    'w-full rounded-lg border p-3 text-left transition hover:bg-slate-50',
                    selected.id === review.id ? 'border-emerald-300 bg-emerald-50/60 ring-4 ring-emerald-50' : 'border-slate-200 bg-white',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-slate-950">{review.author}</p>
                    <ReviewMetaBadges review={review} />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{review.content}</p>
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-950">Trình soạn phản hồi</h2>
                <p className="mt-1 text-sm text-slate-500">Bản nháp được cá nhân hóa theo đánh giá đã chọn.</p>
              </div>
              <ReviewMetaBadges review={selected} />
            </div>

            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="font-semibold text-slate-950">{selected.author}</p>
              <p className="mt-1 text-xs text-slate-500">{selected.date} · {selected.platform} · {selected.aspect}</p>
              <p className="mt-3 text-sm leading-6 text-slate-700">{selected.content}</p>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">
                Giọng văn
                <select
                  value={tone}
                  onChange={(event) => {
                    setTone(event.target.value);
                    regenerateReply(event.target.value, language);
                  }}
                  className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                >
                  <option>Chuyên nghiệp</option>
                  <option>Ấm áp</option>
                  <option>Ngắn gọn</option>
                  <option>Xin lỗi và khắc phục</option>
                </select>
              </label>
              <label className="text-sm font-semibold text-slate-700">
                Ngôn ngữ
                <select
                  value={language}
                  onChange={(event) => {
                    setLanguage(event.target.value);
                    regenerateReply(tone, event.target.value);
                  }}
                  className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                >
                  <option>Theo ngôn ngữ đánh giá</option>
                  <option>Tiếng Việt</option>
                  <option value="English">Tiếng Anh</option>
                </select>
              </label>
            </div>

            <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  <Sparkles className="h-4 w-4" />
                  Gợi ý phản hồi AI
                </p>
                <button type="button" onClick={() => regenerateReply()} className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800">
                  Tạo lại
                </button>
              </div>
              <textarea
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                className="min-h-44 w-full rounded-lg border border-emerald-200 bg-white p-3 text-sm leading-6 text-slate-700 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={shortenReply} className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">
                  Ngắn gọn hơn
                </button>
                <button type="button" onClick={expandReply} className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">
                  Chi tiết hơn
                </button>
              </div>
            </div>

            <div className="mt-5 rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-2 text-sm font-semibold text-slate-950">
                    <Eye className="h-4 w-4 text-emerald-700" />
                    Xem trước nội dung gửi lên {selected.platform}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">ReviewAI sẽ gửi đúng nội dung bên dưới sau khi bạn duyệt.</p>
                </div>
                {stage === 'sent' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Đã gửi mô phỏng
                  </span>
                )}
              </div>
              {stage === 'draft' ? (
                <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
                  Bấm "Xem trước" để khóa bản nháp tạm thời và kiểm tra trước khi duyệt.
                </p>
              ) : (
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Phản hồi trên {selected.platform} · {selected.author}
                  </p>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">{reply}</p>
                </div>
              )}
              {stage === 'preview' && (
                <label className="mt-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                  <input
                    type="checkbox"
                    checked={approved}
                    onChange={(event) => setApproved(event.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-amber-300 text-emerald-700"
                  />
                  <span>
                    Tôi đã kiểm tra nội dung, giọng văn, ngôn ngữ và hiểu rằng phản hồi sẽ được gửi lên {selected.platform} trong luồng thật.
                  </span>
                </label>
              )}
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(reply)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Copy className="h-4 w-4" />
                Sao chép
              </button>
              <button
                type="button"
                onClick={() => setDraftSaved(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {draftSaved ? 'Đã lưu nháp' : 'Lưu nháp'}
              </button>
              {stage === 'draft' && (
                <button
                  type="button"
                  onClick={previewReply}
                  disabled={!reply.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-40"
                >
                  <Eye className="h-4 w-4" />
                  Xem trước
                </button>
              )}
              {stage === 'preview' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setStage('draft');
                      setApproved(false);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Sửa tiếp
                  </button>
                  <button
                    type="button"
                    onClick={sendReply}
                    disabled={!approved}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" />
                    Gửi phản hồi mô phỏng
                  </button>
                </>
              )}
              {stage === 'sent' && (
                <Link href="/reviews" className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
                  Về danh sách đánh giá
                </Link>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
