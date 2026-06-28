'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  PlayCircle,
  ShieldAlert,
  Target,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import { alerts as seedAlerts, recommendationRecords } from '@/lib/demo-data';
import type { Recommendation } from '@/types/schema';
import { DemoPageHeader } from './DemoPageHeader';
import { showFlashMessage } from '@/lib/ui-feedback';
import { KineticDotsLoader } from '@/components/ui/KineticDotsLoader';

type AlertItem = (typeof seedAlerts)[number];

type PriorityItem = {
  id: string;
  title: string;
  owner: string;
  impact: number;
  urgency: number;
  priorityScore: number;
  status: string;
  expected: string;
  issueClusterId?: string;
};

interface RecommendationView {
  recommendation: Recommendation;
}

const recommendationStatusLabel = {
  new: 'Mới',
  in_progress: 'Đang xử lý',
  done: 'Hoàn thành',
  dismissed: 'Từ chối',
} as const;

function mapRecommendationToPriority(item: Recommendation): PriorityItem {
  return {
    id: item.id,
    title: item.title,
    owner: item.owner,
    impact: item.impactScore,
    urgency: item.urgencyScore,
    priorityScore: item.priorityScore,
    status: recommendationStatusLabel[item.status],
    expected: item.expectedOutcome,
    issueClusterId: item.issueClusterId ?? undefined,
  };
}

const seedPriorities: PriorityItem[] = recommendationRecords.map(mapRecommendationToPriority);

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cx('rounded-lg border border-slate-200 bg-white p-5 shadow-sm', className)}>{children}</section>;
}

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cx('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold', className)}>{children}</span>;
}

function severityClass(severity: string) {
  if (severity === 'Nghiêm trọng' || severity.includes('Nghi')) return 'bg-red-100 text-red-800';
  if (severity === 'Cao') return 'bg-amber-100 text-amber-800';
  return 'bg-blue-100 text-blue-700';
}

function statusClass(status: string) {
  if (status.includes('Đang')) return 'bg-blue-100 text-blue-700';
  if (status.includes('Hoàn') || status.includes('Đã xử lý')) return 'bg-green-100 text-green-800';
  if (status.includes('Mới') || status.includes('Đã xem')) return 'bg-amber-100 text-amber-800';
  if (status.includes('Từ chối')) return 'bg-red-100 text-red-800';
  return 'bg-slate-100 text-slate-700';
}

function statusDotClass(status: string, selected: boolean) {
  if (selected) {
    if (status.includes('Đang')) return 'bg-blue-700 text-white ring-4 ring-blue-100';
    if (status.includes('Hoàn')) return 'bg-green-700 text-white ring-4 ring-green-100';
    if (status.includes('Từ chối')) return 'bg-red-700 text-white ring-4 ring-red-100';
    return 'bg-amber-600 text-white ring-4 ring-amber-100';
  }
  if (status.includes('Đang')) return 'bg-blue-500 text-white hover:bg-blue-600';
  if (status.includes('Hoàn')) return 'bg-emerald-500 text-white hover:bg-emerald-600';
  if (status.includes('Từ chối')) return 'bg-red-600 text-white hover:bg-red-700';
  return 'bg-amber-500 text-white hover:bg-amber-600';
}

function statusButtonClass(status: string, active: boolean) {
  if (!active) {
    if (status.includes('Đang')) return 'border-blue-200 text-blue-700 hover:bg-blue-50';
    if (status.includes('Hoàn')) return 'border-emerald-200 text-emerald-700 hover:bg-emerald-50';
    if (status.includes('Từ chối')) return 'border-red-200 text-red-700 hover:bg-red-50';
    return 'border-amber-200 text-amber-700 hover:bg-amber-50';
  }
  if (status.includes('Đang')) return 'border-blue-700 bg-blue-700 text-white';
  if (status.includes('Hoàn')) return 'border-emerald-700 bg-emerald-700 text-white';
  if (status.includes('Từ chối')) return 'border-red-700 bg-red-700 text-white';
  return 'border-amber-600 bg-amber-600 text-white';
}

function slaForAlert(alert: AlertItem) {
  if (alert.severity.includes('Nghi')) return 'SLA 2h';
  if (alert.severity === 'Cao') return 'SLA 8h';
  return 'SLA 24h';
}

function alertConfidence(alert: AlertItem) {
  if (alert.severity.includes('Nghi')) return 61;
  if (alert.severity === 'Cao') return 74;
  return 92;
}

function alertQueueScore(alert: AlertItem) {
  const severityScore = alert.severity.includes('Nghi') ? 50 : alert.severity === 'Cao' ? 30 : 8;
  const statusScore = alert.status.includes('xử lý') ? 0 : 18;
  return severityScore + statusScore + (100 - alertConfidence(alert));
}

function priorityConfidence(item: PriorityItem) {
  const score = item.impact + item.urgency;
  if (score >= 17) return 72;
  if (score >= 14) return 80;
  return 88;
}

function AlertCard({
  alert,
  selected,
  onSelect,
  onResolve,
  onAssign,
  assigned,
}: {
  alert: AlertItem;
  selected?: boolean;
  onSelect: (alert: AlertItem) => void;
  onResolve: (id: string) => void;
  onAssign: (id: string) => void;
  assigned?: boolean;
}) {
  const critical = alert.severity.includes('Nghi');
  const confidence = alertConfidence(alert);
  return (
    <article
      className={cx(
        'rounded-lg border bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-sm',
        selected ? 'border-emerald-300 bg-emerald-50/40' : critical ? 'border-red-200 bg-red-50/40' : 'border-slate-200',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <button type="button" onClick={() => onSelect(alert)} className="min-w-0 text-left">
          <p className="text-xs font-semibold text-slate-500">{alert.id} · {alert.time}</p>
          <h2 className="mt-1 font-semibold text-slate-950">{alert.title}</h2>
        </button>
        <div className="flex flex-wrap gap-2">
          <Badge className={severityClass(alert.severity)}>{alert.severity}</Badge>
          <Badge className="bg-slate-100 text-slate-700">{slaForAlert(alert)}</Badge>
          <Badge className={confidence < 70 ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}>
            AI chắc chắn {confidence}%
          </Badge>
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">{alert.message}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => onResolve(alert.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Xử lý
        </button>
        <button
          type="button"
          onClick={() => onAssign(alert.id)}
          disabled={assigned}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <UserPlus className="h-3.5 w-3.5" />
          {assigned ? 'Đã giao' : 'Giao việc'}
        </button>
        <Link href="/priorities" className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100">
          <Target className="h-3.5 w-3.5" />
          Tạo hành động
        </Link>
      </div>
    </article>
  );
}

function PriorityBadge({ item }: { item: PriorityItem }) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Badge className={statusClass(item.status)}>{item.status}</Badge>
      <Badge className={priorityConfidence(item) < 75 ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}>
        AI {priorityConfidence(item)}%
      </Badge>
    </div>
  );
}

function PriorityMatrix({
  items,
  selectedId,
  onSelect,
}: {
  items: PriorityItem[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="relative h-[380px] rounded-lg border border-slate-200 bg-slate-50 p-5">
      <div className="absolute inset-x-5 top-1/2 border-t border-dashed border-slate-300" />
      <div className="absolute inset-y-5 left-1/2 border-l border-dashed border-slate-300" />
      <span className="absolute left-5 top-4 text-xs font-semibold text-slate-500">Tác động cao</span>
      <span className="absolute bottom-4 right-5 text-xs font-semibold text-slate-500">Khẩn cấp cao</span>
      {items.map((item, index) => {
        const x = 18 + (item.urgency / 10) * 76;
        const y = 90 - (item.impact / 10) * 76;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={cx(
              'absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-bold shadow-sm transition',
              statusDotClass(item.status, selectedId === item.id),
            )}
            style={{ left: `${x}%`, top: `${y}%` }}
            title={item.title}
          >
            {index + 1}
          </button>
        );
      })}
    </div>
  );
}

export function AlertsHome() {
  const [items, setItems] = useState(seedAlerts);
  const [assignedIds, setAssignedIds] = useState<Set<string>>(() => new Set());
  const [severity, setSeverity] = useState('Tất cả');
  const [selectedId, setSelectedId] = useState(seedAlerts[0].id);
  const filtered = items
    .filter((item) => severity === 'Tất cả' || item.severity === severity)
    .sort((a, b) => alertQueueScore(b) - alertQueueScore(a));
  const selected = items.find((item) => item.id === selectedId) ?? items[0];

  const resolve = (id: string) => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, status: 'Đã xử lý' } : item)));
  };

  const resolveTopQueue = () => {
    const ids = new Set(filtered.slice(0, 2).map((item) => item.id));
    setItems((current) => current.map((item) => (ids.has(item.id) ? { ...item, status: 'Đã xử lý' } : item)));
  };

  const assignAlert = (id: string) => {
    setAssignedIds((current) => new Set(current).add(id));
    showFlashMessage('Đã giao cảnh báo cho đội vận hành phụ trách.');
  };

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Cảnh báo"
        title="Trung tâm cảnh báo vận hành"
        description="Theo dõi biến động rating, review tiêu cực, lỗi đồng bộ và xử lý theo SLA trong một hàng đợi rõ ràng."
        action={
          <Link href="/priorities" className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800">
            <Target className="h-4 w-4" />
            Mở ưu tiên hành động
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-red-200 bg-red-50/40">
          <p className="text-sm font-medium text-slate-500">Nghiêm trọng</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{items.filter((item) => item.severity.includes('Nghi')).length}</p>
          <p className="mt-2 text-sm font-semibold text-red-700">Cần xử lý trong 2h</p>
        </Card>
        <Card>
          <p className="text-sm font-medium text-slate-500">Đang mở</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{items.filter((item) => !item.status.includes('xử lý')).length}</p>
          <p className="mt-2 text-sm font-semibold text-amber-700">Chờ phân công</p>
        </Card>
        <Card>
          <p className="text-sm font-medium text-slate-500">Đã xử lý</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{items.filter((item) => item.status.includes('xử lý')).length}</p>
          <p className="mt-2 text-sm font-semibold text-emerald-700">SLA đang ổn định</p>
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap gap-2">
          {['Tất cả', 'Nghiêm trọng', 'Cao', 'Thông tin'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSeverity(item)}
              className={cx(
                'rounded-lg border px-3 py-2 text-sm font-semibold',
                severity === item ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50',
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.65fr)]">
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-950">Hàng đợi cảnh báo cần duyệt</h2>
              <p className="mt-1 text-sm text-slate-500">Sắp xếp theo SLA, mức rủi ro và độ chắc chắn để xử lý cảnh báo cần người kiểm tra trước.</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={resolveTopQueue} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Duyệt 2 cảnh báo đầu
              </button>
              <BellRing className="h-5 w-5 text-emerald-700" />
            </div>
          </div>
          <div className="space-y-3">
            {filtered.map((alert) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                selected={selected.id === alert.id}
                onSelect={(item) => setSelectedId(item.id)}
                onResolve={resolve}
                onAssign={assignAlert}
                assigned={assignedIds.has(alert.id)}
              />
            ))}
          </div>
        </Card>

        <Card className="xl:sticky xl:top-24">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-950">Chi tiết cảnh báo</h2>
              <p className="mt-1 text-sm text-slate-500">Ngữ cảnh và hành động nhanh.</p>
            </div>
            <Badge className={severityClass(selected.severity)}>{selected.severity}</Badge>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500">{selected.id} · {selected.time}</p>
            <h3 className="mt-1 font-semibold text-slate-950">{selected.title}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-700">{selected.message}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge className="bg-slate-100 text-slate-700">{slaForAlert(selected)}</Badge>
              <Badge className={statusClass(selected.status)}>{selected.status}</Badge>
              <Badge className={alertConfidence(selected) < 70 ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}>
                AI chắc chắn {alertConfidence(selected)}%
              </Badge>
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            <button type="button" onClick={() => resolve(selected.id)} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              Xử lý cảnh báo
            </button>
            <button
              type="button"
              onClick={() => assignAlert(selected.id)}
              disabled={assignedIds.has(selected.id)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserPlus className="h-4 w-4" />
              {assignedIds.has(selected.id) ? 'Đã giao việc' : 'Giao việc'}
            </button>
            <Link href="/priorities" className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <ArrowRight className="h-4 w-4" />
              Tạo hành động ưu tiên
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function PrioritiesHome() {
  const [items, setItems] = useState<PriorityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usingFallback, setUsingFallback] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const urlParams = new URLSearchParams(window.location.search);
    const issueId = urlParams.get('issueId');

    const applyPriorities = (mapped: PriorityItem[], fallback: boolean) => {
      if (!active) return;
      setItems(mapped);
      setUsingFallback(fallback);

      let targetId = mapped[0]?.id ?? null;
      if (issueId) {
        const found = mapped.find((item) => item.issueClusterId === issueId);
        if (found) {
          targetId = found.id;
        }
      }
      setSelectedId((prev) => prev ?? targetId);
    };

    fetch('/api/recommendations')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        return (await response.json()) as RecommendationView[];
      })
      .then((data) => {
        applyPriorities(data.map((item) => mapRecommendationToPriority(item.recommendation)), false);
        setError(null);
      })
      .catch(() => {
        applyPriorities(seedPriorities, true);
        setError('Không tải được dữ liệu trực tiếp, đang hiển thị dữ liệu mẫu.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const selected = items.find((item) => item.id === selectedId) ?? null;

  const updateStatus = (status: string) => {
    if (!selected) return;
    const statusMap: Record<string, string> = {
      'Mới': 'new',
      'Đang xử lý': 'in_progress',
      'Hoàn thành': 'done',
    };
    const dbStatus = statusMap[status] || 'new';

    setItems((current) => current.map((item) => (item.id === selected.id ? { ...item, status } : item)));

    fetch('/api/recommendations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: [selected.id], status: dbStatus }),
    }).catch((err) => console.error('Failed to save status update:', err));
  };

  const sorted = useMemo(() => [...items].sort((a, b) => b.priorityScore - a.priorityScore), [items]);

  const startTopActions = () => {
    const targetActions = sorted.slice(0, 2).filter((item) => item.status === 'Mới');
    if (targetActions.length === 0) return;

    const ids = targetActions.map((item) => item.id);
    const idsSet = new Set(ids);

    setItems((current) =>
      current.map((item) => (idsSet.has(item.id) ? { ...item, status: 'Đang xử lý' } : item)),
    );

    fetch('/api/recommendations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids, status: 'in_progress' }),
    }).catch((err) => console.error('Failed to save batch status update:', err));
  };

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Ưu tiên hành động"
        title="Bảng hành động theo tác động và độ khẩn cấp"
        description="Chuyển cảnh báo và insight AI thành danh sách hành động có chủ sở hữu, trạng thái và kỳ vọng tác động."
        action={
          <Link href="/alerts" className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <ShieldAlert className="h-4 w-4" />
            Xem cảnh báo
          </Link>
        }
      />

      {loading && (
        <KineticDotsLoader
          className="rounded-lg border border-blue-200 bg-blue-50/50 shadow-sm"
          minHeight={180}
          message="Đang tải hành động ưu tiên..."
          delayedMessage="Đang xếp hạng tác động và mức độ khẩn cấp."
        />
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

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <p className="text-sm font-medium text-slate-500">Tổng hành động</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{items.length}</p>
          <p className="mt-2 text-sm font-semibold text-emerald-700">Đã ưu tiên bởi AI</p>
        </Card>
        <Card className="border-amber-200 bg-amber-50/40">
          <p className="text-sm font-medium text-slate-500">Mới</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{items.filter((item) => item.status.includes('Mới')).length}</p>
          <p className="mt-2 text-sm font-semibold text-amber-700">Cần phân công</p>
        </Card>
        <Card>
          <p className="text-sm font-medium text-slate-500">Đang xử lý</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{items.filter((item) => item.status.includes('Đang')).length}</p>
          <p className="mt-2 text-sm font-semibold text-blue-700">Có owner</p>
        </Card>
        <Card>
          <p className="text-sm font-medium text-slate-500">Hoàn thành</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{items.filter((item) => item.status.includes('Hoàn')).length}</p>
          <p className="mt-2 text-sm font-semibold text-emerald-700">Đã chốt</p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)]">
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-950">Ma trận ưu tiên</h2>
              <p className="mt-1 text-sm text-slate-500">Trục dọc là tác động, trục ngang là độ khẩn cấp.</p>
            </div>
            <Target className="h-5 w-5 text-emerald-700" />
          </div>
          <PriorityMatrix items={items} selectedId={selectedId ?? ''} onSelect={setSelectedId} />
        </Card>

        <Card className="xl:sticky xl:top-24">
          {selected ? (
            <>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-500">{selected.id} · {selected.owner}</p>
                  <h2 className="mt-1 text-xl font-bold text-slate-950">{selected.title}</h2>
                </div>
                <PriorityBadge item={selected} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">Tác động</p>
                  <p className="mt-1 text-2xl font-bold text-slate-950">{selected.impact}/10</p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">Độ khẩn cấp</p>
                  <p className="mt-1 text-2xl font-bold text-slate-950">{selected.urgency}/10</p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">Điểm ưu tiên</p>
                  <p className="mt-1 text-2xl font-bold text-slate-950">{selected.priorityScore}</p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">Kỳ vọng</p>
                  <p className="mt-1 text-sm font-bold text-emerald-700">{selected.expected.split('\n\n')[0]}</p>
                </div>
              </div>
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/50 p-4">
                <h3 className="text-sm font-bold text-slate-950">Chi tiết giải pháp & hành động đề xuất</h3>
                <div className="mt-2 text-sm text-slate-700 whitespace-pre-wrap leading-6">
                  {selected.expected}
                </div>
              </div>
              <div className="mt-4">
                <p className="text-xs font-semibold text-slate-500 mb-2">Trạng thái xử lý</p>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
                  {['Mới', 'Đang xử lý', 'Hoàn thành'].map((status) => {
                    const isActive = selected.status === status;
                    let activeBg = 'bg-white text-slate-900 shadow-sm';
                    if (isActive) {
                      if (status === 'Mới') activeBg = 'bg-amber-500 text-white shadow-sm';
                      else if (status === 'Đang xử lý') activeBg = 'bg-blue-600 text-white shadow-sm';
                      else if (status === 'Hoàn thành') activeBg = 'bg-emerald-600 text-white shadow-sm';
                    }
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => updateStatus(status)}
                        className={cx(
                          'rounded-md py-2 text-xs font-bold transition-all text-center',
                          isActive ? activeBg : 'text-slate-600 hover:bg-white/40 hover:text-slate-900',
                        )}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
              {loading ? 'Đang tải hành động…' : 'Không có hành động để hiển thị.'}
            </p>
          )}
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-950">Hàng đợi hành động cần duyệt</h2>
            <p className="mt-1 text-sm text-slate-500">Sắp xếp theo tác động và độ khẩn cấp, kèm độ chắc chắn để chọn việc nên duyệt trước.</p>
          </div>
          <button type="button" onClick={startTopActions} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-800">
            <PlayCircle className="h-4 w-4" />
            Duyệt 2 hành động đầu
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {sorted.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={cx(
                'rounded-lg border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-sm flex flex-col justify-between min-h-[160px]',
                selectedId === item.id ? 'border-emerald-300 bg-emerald-50/40 shadow-sm' : 'border-slate-200 bg-white',
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-400"># {item.id} · {item.owner}</span>
                  <PriorityBadge item={item} />
                </div>
                <p className="mt-2 font-semibold text-sm leading-snug text-slate-950 line-clamp-2">{item.title}</p>
                <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {item.expected.split('\n\n')[0]}
                </p>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500">
                <span className="text-slate-400">Độ khẩn cấp: {item.urgency}/10</span>
                <span className="text-emerald-700 font-bold">Tác động: {item.impact}/10</span>
              </div>
            </button>
          ))}
          {!loading && sorted.length === 0 && (
            <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500 md:col-span-2 xl:col-span-4">
              Chưa có hành động ưu tiên nào.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
