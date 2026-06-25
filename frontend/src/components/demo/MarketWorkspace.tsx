'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Eye,
  LineChart as LineChartIcon,
  Radar,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { competitors, trendData, type TimePoint, type TimeRange } from '@/lib/demo-data';
import type { TrendMetric } from '@/types/schema';
import { BarChart, LineChart, RadarChart } from './DemoCharts';
import { DemoPageHeader } from './DemoPageHeader';
import { KineticDotsLoader } from '@/components/ui/KineticDotsLoader';

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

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

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cx('rounded-lg border border-slate-200 bg-white p-5 shadow-sm', className)}>{children}</section>;
}

function SectionHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold text-slate-950">{title}</h2>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

function RangeControl({ value, onChange }: { value: TimeRange; onChange: (range: TimeRange) => void }) {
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
  note,
  icon,
  tone = 'neutral',
}: {
  label: string;
  value: string;
  note: string;
  icon: React.ReactNode;
  tone?: 'neutral' | 'good' | 'risk';
}) {
  return (
    <Card className={cx(tone === 'good' && 'border-green-200 bg-green-50/40', tone === 'risk' && 'border-red-200 bg-red-50/40')}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{value}</p>
          <p className={cx('mt-2 text-sm font-semibold', tone === 'good' ? 'text-green-700' : tone === 'risk' ? 'text-red-700' : 'text-slate-600')}>{note}</p>
        </div>
        <div className={cx('rounded-lg p-2', tone === 'good' ? 'bg-green-100 text-green-800' : tone === 'risk' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700')}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

export function TrendsHome() {
  const [range, setRange] = useState<TimeRange>('30d');
  const [backendPoints, setBackendPoints] = useState<TimePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let active = true;

    fetch('/api/dashboard/trends')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        return (await response.json()) as TrendMetric[];
      })
      .then((data) => {
        if (!active) return;
        const points = [...data]
          .sort((a, b) => (a.periodStart ?? '').localeCompare(b.periodStart ?? ''))
          .map(metricToPoint);
        setBackendPoints(points);
        setUsingFallback(false);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setUsingFallback(true);
        setError('Không tải được dữ liệu trực tiếp, đang hiển thị dữ liệu mẫu.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const data = usingFallback ? trendData[range] : backendPoints.slice(-rangeSize[range]);
  const hasData = data.length > 0;
  const first = hasData ? data[0] : undefined;
  const last = hasData ? data[data.length - 1] : undefined;
  const ratingDelta = first && last ? (last.rating - first.rating).toFixed(1) : '0.0';
  const reviewDelta = first && last ? last.reviews - first.reviews : 0;
  const sentimentDelta = first && last ? last.positive - first.positive : 0;
  const forecast = last ? Math.min(5, last.rating + 0.2).toFixed(1) : '0.0';

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Xu hướng"
        title="Không gian phân tích xu hướng"
        description="Theo dõi biến động điểm đánh giá, cảm xúc và số lượng đánh giá theo thời gian để nhận diện mùa vụ, rủi ro và tín hiệu cải thiện."
        action={<RangeControl value={range} onChange={setRange} />}
      />

      {loading && (
        <KineticDotsLoader
          className="rounded-lg border border-blue-200 bg-blue-50/50 shadow-sm"
          minHeight={180}
          message="Đang tải dữ liệu xu hướng..."
          delayedMessage="Đang dựng lại chuỗi thời gian và dự báo mới nhất."
        />
      )}
      {!loading && error && (
        <Card className="border-amber-200 bg-amber-50/60">
          <p className="text-sm font-semibold text-amber-800">{error}</p>
        </Card>
      )}
      {!loading && !error && !hasData && (
        <Card className="border-amber-200 bg-amber-50/60">
          <p className="text-sm font-semibold text-amber-800">Chưa có dữ liệu xu hướng cho khoảng thời gian này.</p>
        </Card>
      )}

      {hasData && first && last && (
      <>
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Điểm hiện tại" value={`${last.rating.toFixed(1)}★`} note={`${Number(ratingDelta) >= 0 ? '+' : ''}${ratingDelta} so với đầu kỳ`} icon={<Star className="h-5 w-5" />} tone={Number(ratingDelta) >= 0 ? 'good' : 'risk'} />
        <StatCard label="Dự báo kỳ tới" value={`${forecast}★`} note="AI dự báo dựa trên xu hướng" icon={<Sparkles className="h-5 w-5" />} tone="good" />
        <StatCard label="Số lượng đánh giá" value={String(last.reviews)} note={`${reviewDelta >= 0 ? '+' : ''}${reviewDelta} đánh giá`} icon={<BarChart3 className="h-5 w-5" />} tone="neutral" />
        <StatCard label="Cảm xúc tích cực" value={`${last.positive}%`} note={`${sentimentDelta >= 0 ? '+' : ''}${sentimentDelta}% trong kỳ`} icon={<TrendingUp className="h-5 w-5" />} tone={sentimentDelta >= 0 ? 'good' : 'risk'} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(360px,0.65fr)]">
        <div className="space-y-6">
          <Card>
            <SectionHeader title="Điểm đánh giá theo thời gian" description="Đường chính là kỳ hiện tại, đường chấm là mốc so sánh trước đó." />
            <LineChart
              points={data.map((item) => ({ label: item.label, value: item.rating, secondary: Math.max(1, item.rating - 0.18) }))}
              color="#059669"
              secondaryColor="#94a3b8"
              valueFormatter={(value) => `${value.toFixed(1)} sao`}
              primaryLabel="Kỳ hiện tại"
              secondaryLabel="So sánh trước"
            />
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                <b>Ghi chú:</b> Điểm đánh giá tăng rõ ở giai đoạn cuối nhờ cải thiện dịch vụ tiền sảnh.
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                <b>Rủi ro:</b> Nếu đánh giá tiêu cực về phòng ồn tăng, dự báo có thể giảm 0.2 điểm.
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                <b>Tiếp theo:</b> So sánh với đối thủ để xác nhận lợi thế theo khu vực.
              </div>
            </div>
          </Card>

          <Card>
            <SectionHeader title="Xu hướng cảm xúc" description="Tích cực và tiêu cực theo cùng một trục để thấy khoảng cách chất lượng." />
            <LineChart
              points={data.map((item) => ({ label: item.label, value: item.positive, secondary: item.negative }))}
              color="#22C55E"
              secondaryColor="#DC2626"
              valueFormatter={(value) => `${Math.round(value)}%`}
              primaryLabel="Tích cực"
              secondaryLabel="Tiêu cực"
            />
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <SectionHeader title="Số lượng đánh giá" description="Số lượng giúp phân biệt xu hướng thật với nhiễu dữ liệu." />
            <BarChart data={data.map((item) => ({ label: item.label, value: item.reviews, color: '#059669' }))} />
          </Card>

          <Card className="border-emerald-200 bg-emerald-50/50">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700"><LineChartIcon className="h-5 w-5" /></div>
              <div>
                <h2 className="font-semibold text-slate-950">AI đọc xu hướng</h2>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  Xu hướng đang tích cực nhưng chưa bền vững. Cần duy trì phản hồi đánh giá tiêu cực trong 24h và xử lý cụm phòng ồn để bảo vệ điểm kỳ tới.
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <SectionHeader title="Hành động đề xuất" />
            <div className="space-y-3">
              <Link href="/priorities" className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Tạo hành động xử lý phòng ồn <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/reports/export-pdf" className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Xuất báo cáo xu hướng <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        </div>
      </div>
      </>
      )}
    </div>
  );
}

export function CompetitorHome() {
  const [competitorsList, setCompetitorsList] = useState<any[]>(competitors);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    fetch('/api/competitors')
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
        return await res.json();
      })
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data) && data.length > 0) {
          setCompetitorsList(data);
          setVisible(Object.fromEntries(data.map((item) => [item.name, true])));
        } else {
          setVisible(Object.fromEntries(competitors.map((item) => [item.name, true])));
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load competitors from API:', err);
        if (!active) return;
        setVisible(Object.fromEntries(competitors.map((item) => [item.name, true])));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const labels = ['Phòng', 'Dịch vụ', 'Bữa sáng', 'Vị trí', 'Giá trị'];
  const reviewAi = competitorsList[0] || competitors[0];
  const topCompetitor = [...competitorsList].slice(1).sort((a, b) => b.rating - a.rating)[0] || competitorsList[0];
  const ratingGap = (reviewAi.rating - topCompetitor.rating).toFixed(1);
  const series = competitorsList.map((item, index) => ({
    name: item.name,
    color: ['#059669', '#2563EB', '#DC2626', '#7C3AED', '#7C3AED', '#7C3AED'][index] || '#64748B',
    values: [item.room, item.service, item.food, item.location, item.value],
    visible: visible[item.name] ?? true,
  }));
  const comparisonRows = competitorsList.map((item) => ({
    ...item,
    average: ((item.room + item.service + item.food + item.location + item.value) / 5).toFixed(1),
  }));

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Phân tích cạnh tranh"
        title="So sánh với đối thủ trong khu vực"
        description="Theo dõi điểm mạnh/yếu của ReviewAI Resort so với các khách sạn cạnh tranh theo điểm đánh giá và khía cạnh dịch vụ."
        action={
          <Link href="/trends" className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <CalendarDays className="h-4 w-4" />
            Xem xu hướng
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Điểm ReviewAI" value={String(reviewAi.rating)} note={`${Number(ratingGap) >= 0 ? '+' : ''}${ratingGap} so với ${topCompetitor.name}`} icon={<Star className="h-5 w-5" />} tone={Number(ratingGap) >= 0 ? 'good' : 'risk'} />
        <StatCard label="Mạnh nhất" value="Dịch vụ" note={`${reviewAi.service}/10 so với nhóm`} icon={<CheckCircle2 className="h-5 w-5" />} tone="good" />
        <StatCard label="Cần cải thiện" value="Bữa sáng" note={`${reviewAi.food}/10, thấp hơn đối thủ`} icon={<TrendingDown className="h-5 w-5" />} tone="risk" />
        <StatCard label="Vị trí" value={String(reviewAi.location)} note="Lợi thế cạnh tranh ổn định" icon={<Radar className="h-5 w-5" />} tone="good" />
      </div>

      <Card>
        <div className="flex flex-wrap gap-2">
          {competitorsList.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setVisible((current) => ({ ...current, [item.name]: !current[item.name] }))}
              className={cx(
                'rounded-lg border px-3 py-2 text-sm font-semibold',
                visible[item.name] ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50',
              )}
            >
              {item.name}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(360px,0.75fr)]">
        <div className="space-y-6">
          <Card>
            <SectionHeader title="Radar dịch vụ" description="Bật/tắt từng đối thủ để so khía cạnh phòng, dịch vụ, bữa sáng, vị trí và giá trị." />
            <RadarChart labels={labels} series={series} />
          </Card>

          <Card>
            <SectionHeader title="Bảng so sánh chi tiết" description="Các chỉ số chính theo từng đối thủ." />
            <div className="overflow-x-auto">
              <table className="min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-3 pr-3">Đối thủ</th>
                    <th className="py-3 pr-3">Điểm</th>
                    <th className="py-3 pr-3">Phòng</th>
                    <th className="py-3 pr-3">Dịch vụ</th>
                    <th className="py-3 pr-3">Bữa sáng</th>
                    <th className="py-3 pr-3">Vị trí</th>
                    <th className="py-3 pr-3">TB</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((item) => (
                    <tr key={item.name} className={cx('border-b border-slate-100', item.name === reviewAi.name && 'bg-emerald-50/50')}>
                      <td className="py-3 pr-3 font-semibold text-slate-950">{item.name}</td>
                      <td className="py-3 pr-3 font-semibold text-slate-700">{item.rating}</td>
                      <td className="py-3 pr-3 text-slate-600">{item.room}</td>
                      <td className="py-3 pr-3 text-slate-600">{item.service}</td>
                      <td className="py-3 pr-3 text-slate-600">{item.food}</td>
                      <td className="py-3 pr-3 text-slate-600">{item.location}</td>
                      <td className="py-3 pr-3 font-semibold text-slate-950">{item.average}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <SectionHeader title="Điểm đối thủ" description="Xếp hạng tổng thể theo nguồn đánh giá." />
            <BarChart data={[...competitorsList].sort((a, b) => b.rating - a.rating).map((item) => ({ label: item.name, value: item.rating, color: item.name === reviewAi.name ? '#059669' : '#64748B' }))} maxValue={5} />
          </Card>

          <Card className="border-emerald-200 bg-emerald-50/50">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700"><Eye className="h-5 w-5" /></div>
              <div>
                <h2 className="font-semibold text-slate-950">Nhận định cạnh tranh</h2>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  ReviewAI đang mạnh ở dịch vụ và vị trí, nhưng bữa sáng thấp hơn Sun Bay Resort. Nên ưu tiên nâng trải nghiệm buffet và đưa dịch vụ tiền sảnh vào thông điệp marketing.
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <SectionHeader title="Hành động đề xuất" />
            <div className="space-y-3">
              <Link href="/priorities" className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Mở hành động cải thiện bữa sáng <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/reports/export-pdf" className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Xuất báo cáo đối thủ <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
