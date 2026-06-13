'use client';

// TODO(contract-cleanup): legacy all-in-one demo views kept for compatibility.
// Do not use this file as backend contract; use dedicated workspace components
// and docs/API_CONTRACT.md instead.
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Download,
  FileText,
  Filter,
  Lightbulb,
  MessageSquareReply,
  Search,
  ShieldCheck,
  Star,
  TrendingUp,
} from 'lucide-react';
import {
  alerts as seedAlerts,
  aspects,
  competitors,
  platformSummary,
  priorities as seedPriorities,
  recurringIssues,
  reports,
  reviews,
  sentimentLabels,
  sentimentSummary,
  trendData,
  type Platform,
  type ReviewDemo,
  type Sentiment,
  type TimeRange,
} from '@/lib/demo-data';
import {
  BarChart,
  DonutChart,
  LineChart,
  PriorityMatrix,
  RadarChart,
  StackedBarChart,
} from './DemoCharts';

const rangeLabels: Record<TimeRange, string> = {
  '7d': '7 ngày',
  '30d': '30 ngày',
  '90d': '90 ngày',
};

const sentimentByLabel: Record<string, Sentiment> = {
  [sentimentLabels.positive]: 'positive',
  [sentimentLabels.neutral]: 'neutral',
  [sentimentLabels.negative]: 'negative',
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

function Card({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx('rounded-lg border border-slate-200 bg-white p-5 shadow-sm', className)}>
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-base font-semibold text-slate-950">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function PageFrame({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase text-emerald-700">{eyebrow}</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-950">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
          <ShieldCheck className="h-4 w-4" />
          Dữ liệu demo đã đồng bộ
        </div>
      </div>
      {children}
    </main>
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
  tone?: 'positive' | 'neutral' | 'alert';
  sparkline?: string;
}) {
  return (
    <div
      className={cx(
        'rounded-lg border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md',
        tone === 'alert' ? 'border-rose-200 bg-rose-50/40' : 'border-slate-200',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{value}</p>
        </div>
        <div className={cx('rounded-lg p-2', tone === 'alert' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-50 text-emerald-700')}>{icon}</div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className={cx('text-sm font-semibold', tone === 'alert' ? 'text-rose-700' : 'text-emerald-700')}>{delta}</p>
        {sparkline && (
          <svg viewBox="0 0 84 28" className="h-7 w-20 shrink-0" aria-hidden="true">
            <path d={sparkline} fill="none" stroke={tone === 'alert' ? '#dc2626' : '#0f766e'} strokeWidth="3" strokeLinecap="round" />
          </svg>
        )}
      </div>
    </div>
  );
}

function ReviewList({ items }: { items: ReviewDemo[] }) {
  if (!items.length) {
    return <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">Không có review phù hợp.</div>;
  }

  return (
    <div className="space-y-3">
      {items.map((review) => (
        <div
          key={review.id}
          className={cx(
            'rounded-lg border bg-white p-4',
            review.sentiment === 'negative' ? 'border-rose-200 bg-rose-50/40' : 'border-slate-200',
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
                className={cx(
                  'rounded-full px-2.5 py-1 text-xs font-semibold',
                  review.platform === 'Google' && 'bg-blue-50 text-blue-700',
                  review.platform === 'Booking' && 'bg-sky-50 text-sky-800',
                  review.platform === 'Agoda' && 'bg-rose-50 text-rose-700',
                  review.platform === 'TripAdvisor' && 'bg-emerald-50 text-emerald-700',
                )}
              >
                {review.platform}
              </span>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">{review.rating} sao</span>
              <span
                className={cx(
                  'rounded-full px-2.5 py-1 text-xs font-semibold',
                  review.sentiment === 'positive' && 'bg-emerald-50 text-emerald-700',
                  review.sentiment === 'neutral' && 'bg-amber-50 text-amber-700',
                  review.sentiment === 'negative' && 'bg-rose-50 text-rose-700',
                )}
              >
                {sentimentLabels[review.sentiment]}
              </span>
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-700">{review.content}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/reviews/reply" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700">
              {review.sentiment === 'positive' ? 'Cảm ơn bằng AI' : 'Phản hồi AI'}
            </Link>
            <button type="button" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              Báo cáo phòng ban
            </button>
            <button type="button" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              Đánh dấu xử lý
            </button>
          </div>
          {review.issue && <p className="mt-2 text-xs font-medium text-rose-700">Vấn đề: {review.issue}</p>}
        </div>
      ))}
    </div>
  );
}

export function DashboardDemo() {
  const [range, setRange] = useState<TimeRange>('7d');
  const [platform, setPlatform] = useState<string | undefined>();
  const [sentiment, setSentiment] = useState<string | undefined>();
  const visibleReviews = reviews.filter((review) => {
    const platformMatch = !platform || review.platform === platform;
    const selectedSentiment = sentiment ? sentimentByLabel[sentiment] : undefined;
    const sentimentMatch = !selectedSentiment || review.sentiment === selectedSentiment;
    return platformMatch && sentimentMatch;
  });
  const latestTrend = trendData[range];
  const averageRating = (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1);

  return (
    <PageFrame
      eyebrow="Tổng quan"
      title="Dashboard phân tích review du lịch"
      description="Theo dõi rating, sentiment, nguồn review và vấn đề nổi bật trên các nền tảng trong một màn hình."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Rating trung bình" value={averageRating} delta="+0.2 so với kỳ trước" icon={<Star className="h-5 w-5" />} />
        <StatCard label="Tổng review" value="1,247" delta="+89 review mới" icon={<MessageSquareReply className="h-5 w-5" />} />
        <StatCard label="Sentiment tích cực" value="67%" delta="+5% trong 30 ngày" icon={<TrendingUp className="h-5 w-5" />} />
        <StatCard label="Cần xử lý" value="14" delta="4 vấn đề ưu tiên cao" icon={<AlertTriangle className="h-5 w-5" />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <Card title="Rating theo thời gian" action={<RangeControl value={range} onChange={setRange} />}>
          <LineChart points={latestTrend.map((item) => ({ label: item.label, value: item.rating }))} suffix=" sao" color="#0f766e" />
        </Card>
        <Card title="Sentiment review">
          <DonutChart data={sentimentSummary()} activeLabel={sentiment} onSelect={setSentiment} />
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Card title="Review theo nền tảng">
          <BarChart data={platformSummary()} activeLabel={platform} onSelect={setPlatform} />
        </Card>
        <Card
          title="Review liên quan"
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
          <ReviewList items={visibleReviews.slice(0, 4)} />
        </Card>
      </div>
    </PageFrame>
  );
}

export function ReviewsDemo() {
  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState<'all' | Platform>('all');
  const [sentiment, setSentiment] = useState<'all' | Sentiment>('all');
  const [rating, setRating] = useState('all');
  const [selected, setSelected] = useState(reviews[0]);
  const [reply, setReply] = useState('');

  const filtered = useMemo(
    () =>
      reviews.filter((review) => {
        const textMatch = `${review.author} ${review.content} ${review.issue ?? ''}`.toLowerCase().includes(query.toLowerCase());
        const platformMatch = platform === 'all' || review.platform === platform;
        const sentimentMatch = sentiment === 'all' || review.sentiment === sentiment;
        const ratingMatch = rating === 'all' || review.rating >= Number(rating);
        return textMatch && platformMatch && sentimentMatch && ratingMatch;
      }),
    [query, platform, sentiment, rating],
  );

  const generateReply = (review: ReviewDemo) => {
    setSelected(review);
    setReply(
      `Xin chào ${review.author}, cảm ơn quý khách đã chia sẻ đánh giá. Chúng tôi đã ghi nhận vấn đề về ${review.aspect.toLowerCase()} và sẽ ưu tiên xử lý để trải nghiệm lần sau tốt hơn.`,
    );
  };

  return (
    <PageFrame
      eyebrow="Kho review"
      title="Quản lý review tập trung"
      description="Tìm kiếm, lọc và tạo phản hồi AI cho review từ Google, Booking, Agoda và TripAdvisor."
    >
      <Card>
        <div className="grid gap-3 lg:grid-cols-[1fr_160px_160px_140px]">
          <label className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm theo nội dung, tác giả, vấn đề"
              className="w-full rounded-lg border-slate-200 pl-9 text-sm"
            />
          </label>
          <select value={platform} onChange={(event) => setPlatform(event.target.value as 'all' | Platform)} className="rounded-lg border-slate-200 text-sm">
            <option value="all">Tất cả nền tảng</option>
            <option value="Google">Google</option>
            <option value="Booking">Booking</option>
            <option value="Agoda">Agoda</option>
            <option value="TripAdvisor">TripAdvisor</option>
          </select>
          <select value={sentiment} onChange={(event) => setSentiment(event.target.value as 'all' | Sentiment)} className="rounded-lg border-slate-200 text-sm">
            <option value="all">Tất cả sentiment</option>
            <option value="positive">Tích cực</option>
            <option value="neutral">Trung tính</option>
            <option value="negative">Tiêu cực</option>
          </select>
          <select value={rating} onChange={(event) => setRating(event.target.value)} className="rounded-lg border-slate-200 text-sm">
            <option value="all">Mọi rating</option>
            <option value="4">Từ 4 sao</option>
            <option value="3">Từ 3 sao</option>
            <option value="2">Từ 2 sao</option>
          </select>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card title={`Danh sách review (${filtered.length})`}>
          <div className="overflow-x-auto">
            <table className="min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-3">Nguồn</th>
                  <th className="py-3 pr-3">Tác giả</th>
                  <th className="py-3 pr-3">Nội dung</th>
                  <th className="py-3 pr-3">Rating</th>
                  <th className="py-3 pr-3">AI</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((review) => (
                  <tr key={review.id} className="border-b border-slate-100 align-top hover:bg-slate-50">
                    <td className="py-3 pr-3 font-medium text-slate-700">{review.platform}</td>
                    <td className="py-3 pr-3 text-slate-700">{review.author}</td>
                    <td className="max-w-md py-3 pr-3 text-slate-600">{review.content}</td>
                    <td className="py-3 pr-3 font-semibold text-slate-950">{review.rating}</td>
                    <td className="py-3 pr-3">
                      <button
                        type="button"
                        onClick={() => generateReply(review)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <Bot className="h-3.5 w-3.5" />
                        Trả lời
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Chi tiết và phản hồi AI">
          <ReviewList items={[selected]} />
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-900">
              <Bot className="h-4 w-4" />
              Gợi ý phản hồi
            </p>
            <textarea
              value={reply || 'Chọn nút Trả lời trong bảng để sinh phản hồi mẫu.'}
              onChange={(event) => setReply(event.target.value)}
              className="min-h-32 w-full rounded-lg border-emerald-200 bg-white text-sm"
            />
          </div>
        </Card>
      </div>
    </PageFrame>
  );
}

export function AiAnalysisDemo() {
  const weakest = [...aspects].sort((a, b) => a.score - b.score)[0];
  return (
    <PageFrame
      eyebrow="AI analysis"
      title="Phân tích cảm xúc và khía cạnh dịch vụ"
      description="Gom sentiment theo từng khía cạnh, rút ra điểm mạnh, điểm yếu và insight tự động."
    >
      <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
        <Card title="Sentiment theo khía cạnh">
          <StackedBarChart data={aspects.map((item) => ({ label: item.name, positive: item.positive, neutral: item.neutral, negative: item.negative }))} />
        </Card>
        <Card title="Điểm dịch vụ">
          <RadarChart
            labels={aspects.map((item) => item.name)}
            series={[{ name: 'ReviewAI Resort', color: '#0f766e', values: aspects.map((item) => item.score) }]}
          />
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <Lightbulb className="mb-3 h-5 w-5 text-amber-500" />
          <h3 className="font-semibold text-slate-950">Điểm cần ưu tiên</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{weakest.name} đang có điểm {weakest.score}/10, liên quan trực tiếp đến sentiment tiêu cực.</p>
        </Card>
        <Card>
          <CheckCircle2 className="mb-3 h-5 w-5 text-emerald-600" />
          <h3 className="font-semibold text-slate-950">Điểm mạnh</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">Nhân viên và vị trí tạo nhiều review tích cực nhất, nên tiếp tục đưa vào thông điệp marketing.</p>
        </Card>
        <Card>
          <AlertTriangle className="mb-3 h-5 w-5 text-rose-600" />
          <h3 className="font-semibold text-slate-950">Rủi ro</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">Phòng ồn và bữa sáng lặp lại có tần suất cao, có thể kéo rating Booking và Agoda xuống.</p>
        </Card>
      </div>
    </PageFrame>
  );
}

export function RecurringIssuesDemo() {
  const [selectedId, setSelectedId] = useState(recurringIssues[0].id);
  const selected = recurringIssues.find((item) => item.id === selectedId) ?? recurringIssues[0];
  const relatedReviews = reviews.filter((review) => selected.reviews.includes(review.id));

  return (
    <PageFrame
      eyebrow="Vấn đề lặp lại"
      title="Phát hiện cụm phàn nàn có tần suất cao"
      description="Gom nhóm review tương tự để nhìn thấy vấn đề ảnh hưởng lớn đến rating và trải nghiệm khách."
    >
      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Card title="Tần suất vấn đề">
          <BarChart
            data={recurringIssues.map((item) => ({ label: item.title, value: item.frequency, color: item.severity === 'Cao' ? '#dc2626' : '#f59e0b' }))}
            activeLabel={selected.title}
            onSelect={(label) => setSelectedId(recurringIssues.find((item) => item.title === label)?.id ?? selectedId)}
          />
        </Card>
        <Card title={selected.title}>
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Số lần xuất hiện" value={String(selected.frequency)} delta="Trong tập review gần nhất" icon={<Filter className="h-5 w-5" />} />
            <StatCard label="Impact" value={`${selected.impact}/10`} delta="Ảnh hưởng đến rating" icon={<TrendingUp className="h-5 w-5" />} />
            <StatCard label="Mức độ" value={selected.severity} delta={selected.aspect} icon={<AlertTriangle className="h-5 w-5" />} />
          </div>
          <div className="mt-5">
            <ReviewList items={relatedReviews} />
          </div>
        </Card>
      </div>
    </PageFrame>
  );
}

export function PrioritiesDemo() {
  const [items, setItems] = useState(seedPriorities);
  const [selectedId, setSelectedId] = useState(seedPriorities[0].id);
  const selected = items.find((item) => item.id === selectedId) ?? items[0];

  const updateStatus = (status: string) => {
    setItems((current) => current.map((item) => (item.id === selected.id ? { ...item, status } : item)));
  };

  return (
    <PageFrame
      eyebrow="Ưu tiên hành động"
      title="Ma trận impact và urgency"
      description="Sắp xếp hành động theo mức độ ảnh hưởng, độ khẩn cấp và bộ phận phụ trách."
    >
      <div className="grid gap-6 xl:grid-cols-[1fr_0.85fr]">
        <Card title="Ma trận ưu tiên">
          <PriorityMatrix data={items} selectedId={selectedId} onSelect={setSelectedId} />
        </Card>
        <Card title="Hành động đang chọn">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-slate-500">{selected.id} - {selected.owner}</p>
              <h2 className="mt-1 text-xl font-bold text-slate-950">{selected.title}</h2>
              <p className="mt-2 text-sm text-slate-600">Kỳ vọng: {selected.expected}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {['Mới', 'Đang xử lý', 'Hoàn thành'].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => updateStatus(status)}
                  className={cx(
                    'rounded-lg border px-3 py-2 text-sm font-semibold',
                    selected.status === status ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 text-slate-700 hover:bg-slate-50',
                  )}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>
      <Card title="Danh sách hành động">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {items.map((item) => (
            <button key={item.id} type="button" onClick={() => setSelectedId(item.id)} className="rounded-lg border border-slate-200 p-4 text-left hover:bg-slate-50">
              <p className="text-xs font-semibold text-slate-500">{item.id} - {item.status}</p>
              <p className="mt-2 font-semibold text-slate-950">{item.title}</p>
            </button>
          ))}
        </div>
      </Card>
    </PageFrame>
  );
}

export function TrendsDemo() {
  const [range, setRange] = useState<TimeRange>('30d');
  const data = trendData[range];

  return (
    <PageFrame
      eyebrow="Xu hướng"
      title="Theo dõi rating và sentiment theo thời gian"
      description="Đổi khoảng thời gian để xem chất lượng dịch vụ đang tăng hay giảm."
    >
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card title="Rating trend" action={<RangeControl value={range} onChange={setRange} />}>
          <LineChart points={data.map((item) => ({ label: item.label, value: item.rating }))} suffix=" sao" color="#2563eb" />
        </Card>
        <Card title="Khối lượng review">
          <BarChart data={data.map((item) => ({ label: item.label, value: item.reviews, color: '#0f766e' }))} />
        </Card>
      </div>
      <Card title="Sentiment trend">
        <LineChart
          points={data.map((item) => ({ label: item.label, value: item.positive, secondary: item.negative }))}
          suffix="%"
          color="#16a34a"
          secondaryColor="#dc2626"
        />
      </Card>
    </PageFrame>
  );
}

export function CompetitorDemo() {
  const [visible, setVisible] = useState<Record<string, boolean>>(
    Object.fromEntries(competitors.map((item) => [item.name, true])),
  );
  const labels = ['Phòng', 'Dịch vụ', 'Bữa sáng', 'Vị trí', 'Giá trị'];
  const series = competitors.map((item, index) => ({
    name: item.name,
    color: ['#0f766e', '#2563eb', '#dc2626', '#7c3aed'][index],
    values: [item.room, item.service, item.food, item.location, item.value],
    visible: visible[item.name],
  }));

  return (
    <PageFrame
      eyebrow="Competitor"
      title="So sánh với đối thủ trong khu vực"
      description="Bật/tắt từng đối thủ để xem ReviewAI Resort đang mạnh và yếu ở khía cạnh nào."
    >
      <Card>
        <div className="flex flex-wrap gap-2">
          {competitors.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setVisible((current) => ({ ...current, [item.name]: !current[item.name] }))}
              className={cx(
                'rounded-lg border px-3 py-2 text-sm font-medium',
                visible[item.name] ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 text-slate-600',
              )}
            >
              {item.name}
            </button>
          ))}
        </div>
      </Card>
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card title="Radar dịch vụ">
          <RadarChart labels={labels} series={series} />
        </Card>
        <Card title="Rating đối thủ">
          <BarChart data={[...competitors].sort((a, b) => b.rating - a.rating).map((item) => ({ label: item.name, value: item.rating, color: item.name === 'ReviewAI Resort' ? '#0f766e' : '#64748b' }))} maxValue={5} />
        </Card>
      </div>
    </PageFrame>
  );
}

export function AlertsDemo() {
  const [items, setItems] = useState(seedAlerts);
  const [severity, setSeverity] = useState('Tất cả');
  const filtered = items.filter((item) => severity === 'Tất cả' || item.severity === severity);

  return (
    <PageFrame
      eyebrow="Cảnh báo"
      title="Trung tâm cảnh báo vận hành"
      description="Theo dõi biến động rating, review tiêu cực và trạng thái xử lý cảnh báo."
    >
      <Card>
        <div className="flex flex-wrap gap-2">
          {['Tất cả', 'Nghiêm trọng', 'Cao', 'Thông tin'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSeverity(item)}
              className={cx('rounded-lg border px-3 py-2 text-sm font-medium', severity === item ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 text-slate-600')}
            >
              {item}
            </button>
          ))}
        </div>
      </Card>
      <div className="grid gap-6 xl:grid-cols-[0.75fr_1.25fr]">
        <Card title="Cảnh báo theo mức độ">
          <BarChart
            data={['Nghiêm trọng', 'Cao', 'Thông tin'].map((level) => ({
              label: level,
              value: items.filter((item) => item.severity === level).length,
              color: level === 'Nghiêm trọng' ? '#dc2626' : level === 'Cao' ? '#f59e0b' : '#2563eb',
            }))}
          />
        </Card>
        <Card title="Danh sách cảnh báo">
          <div className="space-y-3">
            {filtered.map((alert) => (
              <div key={alert.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{alert.id} - {alert.time}</p>
                    <h3 className="mt-1 font-semibold text-slate-950">{alert.title}</h3>
                    <p className="mt-2 text-sm text-slate-600">{alert.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setItems((current) => current.map((item) => (item.id === alert.id ? { ...item, status: 'Đã xử lý' } : item)))}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {alert.status}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PageFrame>
  );
}

export function ReportsDemo() {
  const [selectedId, setSelectedId] = useState(reports[0].id);
  const selected = reports.find((item) => item.id === selectedId) ?? reports[0];

  const downloadReport = () => {
    const blob = new Blob(
      [
        `ReviewAI Demo Report\n${selected.name}\nRange: ${selected.range}\nRating: ${selected.score}\n\nTop actions:\n- Cách âm phòng gần đường\n- Cải thiện buffet sáng\n- Mở thêm quầy check-in`,
      ],
      { type: 'application/pdf' },
    );
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${selected.id}.pdf`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PageFrame
      eyebrow="Báo cáo"
      title="Lịch sử và xuất báo cáo"
      description="Tổng hợp insight, chart và hành động ưu tiên thành báo cáo chia sẻ cho ban quản lý."
    >
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card title="Lịch sử báo cáo">
          <div className="space-y-3">
            {reports.map((report) => (
              <button
                key={report.id}
                type="button"
                onClick={() => setSelectedId(report.id)}
                className={cx(
                  'flex w-full items-center justify-between rounded-lg border p-4 text-left',
                  selectedId === report.id ? 'border-slate-950 bg-slate-50' : 'border-slate-200 hover:bg-slate-50',
                )}
              >
                <span>
                  <span className="block font-semibold text-slate-950">{report.name}</span>
                  <span className="text-sm text-slate-500">{report.range}</span>
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">{report.status}</span>
              </button>
            ))}
          </div>
        </Card>
        <Card
          title={selected.name}
          action={
            <button type="button" onClick={downloadReport} className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-3 py-2 text-sm font-semibold text-white">
              <Download className="h-4 w-4" />
              Tải PDF
            </button>
          }
        >
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Rating" value={String(selected.score)} delta={selected.range} icon={<Star className="h-5 w-5" />} />
            <StatCard label="Review" value="1,247" delta="4 nền tảng" icon={<FileText className="h-5 w-5" />} />
            <StatCard label="Action" value="4" delta="2 ưu tiên cao" icon={<Lightbulb className="h-5 w-5" />} />
          </div>
          <div className="mt-5">
            <LineChart points={trendData['7d'].map((item) => ({ label: item.label, value: item.rating }))} suffix=" sao" color="#0f766e" />
          </div>
        </Card>
      </div>
    </PageFrame>
  );
}

export function IntegrationsDemo() {
  const [connected, setConnected] = useState<Record<Platform, boolean>>({
    Google: true,
    Booking: true,
    Agoda: false,
    TripAdvisor: true,
  });

  return (
    <PageFrame
      eyebrow="Tích hợp"
      title="Kết nối nguồn review đa nền tảng"
      description="Quản lý trạng thái đồng bộ review từ Google, Booking, Agoda và TripAdvisor."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {(Object.keys(connected) as Platform[]).map((platform) => (
          <Card key={platform}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-slate-950">{platform}</h2>
                <p className="mt-1 text-sm text-slate-500">{connected[platform] ? 'Đang đồng bộ' : 'Chưa kết nối'}</p>
              </div>
              <span className={cx('h-3 w-3 rounded-full', connected[platform] ? 'bg-emerald-500' : 'bg-slate-300')} />
            </div>
            <button
              type="button"
              onClick={() => setConnected((current) => ({ ...current, [platform]: !current[platform] }))}
              className={cx('mt-5 w-full rounded-lg px-3 py-2 text-sm font-semibold', connected[platform] ? 'bg-slate-100 text-slate-700' : 'bg-slate-950 text-white')}
            >
              {connected[platform] ? 'Ngắt kết nối' : 'Kết nối'}
            </button>
          </Card>
        ))}
      </div>
    </PageFrame>
  );
}

export function ReviewReplyDemo() {
  return (
    <PageFrame
      eyebrow="AI reply"
      title="Sinh phản hồi review bằng AI"
      description="Chọn một review, xem gợi ý phản hồi và chỉnh sửa trước khi gửi lên nền tảng gốc."
    >
      <ReviewsDemo />
      <div className="sr-only">
        <Link href="/reviews">Reviews</Link>
      </div>
    </PageFrame>
  );
}
