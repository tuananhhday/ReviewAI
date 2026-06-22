'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Cable,
  CheckCircle2,
  Clock3,
  Cloud,
  Database,
  KeyRound,
  PlugZap,
  RefreshCw,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import { platformColors, reviews, type Platform } from '@/lib/demo-data';
import { BarChart, LineChart } from './DemoCharts';
import { DemoPageHeader } from './DemoPageHeader';
import { showFlashMessage } from '@/lib/ui-feedback';

type Connector = {
  platform: Platform;
  label: string;
  description: string;
  status: 'healthy' | 'warning' | 'offline';
  lastSync: string;
  nextSync: string;
  latency: string;
  apiScope: string;
};

const connectors: Connector[] = [
  {
    platform: 'Google',
    label: 'Google Business Profile',
    description: 'Điểm địa điểm, đánh giá mới và phản hồi công khai.',
    status: 'healthy',
    lastSync: '07/06 09:30',
    nextSync: '10 phút nữa',
    latency: '1.4s',
    apiScope: 'reviews.read, replies.write',
  },
  {
    platform: 'Booking',
    label: 'Booking.com Partner',
    description: 'Đánh giá lưu trú, điểm dịch vụ và phản hồi khách quốc tế.',
    status: 'warning',
    lastSync: '07/06 08:48',
    nextSync: '22 phút nữa',
    latency: '3.8s',
    apiScope: 'reviews.read',
  },
  {
    platform: 'Agoda',
    label: 'Agoda Connectivity',
    description: 'Nguồn OTA cần xác thực lại token để đồng bộ ổn định.',
    status: 'offline',
    lastSync: '06/06 17:10',
    nextSync: 'Đang tạm dừng',
    latency: '--',
    apiScope: 'token expired',
  },
  {
    platform: 'TripAdvisor',
    label: 'TripAdvisor Reviews',
    description: 'Đánh giá của du khách quốc tế và chủ đề trải nghiệm phổ biến.',
    status: 'healthy',
    lastSync: '07/06 09:15',
    nextSync: '15 phút nữa',
    latency: '2.1s',
    apiScope: 'reviews.read',
  },
];

const syncTrend = [
  { label: '06:00', value: 92, secondary: 96 },
  { label: '08:00', value: 95, secondary: 94 },
  { label: '10:00', value: 88, secondary: 93 },
  { label: '12:00', value: 91, secondary: 95 },
  { label: '14:00', value: 96, secondary: 96 },
  { label: '16:00', value: 94, secondary: 97 },
];

const syncEvents = [
  { time: '09:30', source: 'Google', message: 'Nhận 34 đánh giá mới, 6 đánh giá cần phản hồi.', type: 'success' },
  { time: '08:48', source: 'Booking', message: 'Đồng bộ chậm hơn SLA do giới hạn API.', type: 'warning' },
  { time: '07:15', source: 'TripAdvisor', message: 'Cập nhật cảm xúc và chủ đề thành công.', type: 'success' },
  { time: '06/06', source: 'Agoda', message: 'Token hết hạn, cần kết nối lại tài khoản.', type: 'error' },
];

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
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

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cx('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold', className)}>{children}</span>;
}

function statusMeta(status: Connector['status']) {
  if (status === 'healthy') {
    return {
      label: 'Ổn định',
      className: 'bg-green-100 text-green-800',
      icon: CheckCircle2,
    };
  }
  if (status === 'warning') {
    return {
      label: 'Cần theo dõi',
      className: 'bg-amber-100 text-amber-800',
      icon: AlertTriangle,
    };
  }
  return {
    label: 'Mất kết nối',
    className: 'bg-red-100 text-red-800',
    icon: WifiOff,
  };
}

function StatCard({
  icon: Icon,
  label,
  value,
  helper,
  tone = 'emerald',
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  helper: string;
  tone?: 'emerald' | 'blue' | 'amber' | 'rose';
}) {
  const toneClass = {
    emerald: 'bg-green-100 text-green-800',
    blue: 'bg-blue-100 text-blue-700',
    amber: 'bg-amber-100 text-amber-800',
    rose: 'bg-red-100 text-red-800',
  }[tone];

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{value}</p>
          <p className="mt-1 text-sm text-slate-500">{helper}</p>
        </div>
        <span className={cx('rounded-lg p-2', toneClass)}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </Card>
  );
}

function ConnectorCard({
  connector,
  connected,
  selected,
  onSelect,
  onToggle,
  onSync,
  syncing,
}: {
  connector: Connector;
  connected: boolean;
  selected: boolean;
  onSelect: (platform: Platform) => void;
  onToggle: (platform: Platform) => void;
  onSync: (platform: Platform) => void;
  syncing?: boolean;
}) {
  const meta = statusMeta(connected ? connector.status : 'offline');
  const Icon = meta.icon;

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onSelect(connector.platform)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(connector.platform);
        }
      }}
      className={cx(
        'cursor-pointer rounded-lg border bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-sm',
        selected ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 text-left">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: platformColors[connector.platform] }} />
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{connector.platform}</p>
          </div>
          <h2 className="mt-2 font-semibold text-slate-950">{connector.label}</h2>
        </div>
        <Badge className={meta.className}>
          <Icon className="mr-1 h-3.5 w-3.5" />
          {meta.label}
        </Badge>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">{connector.description}</p>
      <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 sm:grid-cols-3">
        <span>
          <b className="block text-slate-900">Lần cuối</b>
          {connected ? connector.lastSync : 'Chưa kết nối'}
        </span>
        <span>
          <b className="block text-slate-900">Lịch kế tiếp</b>
          {connected ? connector.nextSync : 'Tạm dừng'}
        </span>
        <span>
          <b className="block text-slate-900">Độ trễ</b>
          {connected ? connector.latency : '--'}
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggle(connector.platform);
          }}
          className={cx(
            'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition',
            connected ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50' : 'bg-emerald-600 text-white hover:bg-emerald-700',
          )}
        >
          <PlugZap className="h-3.5 w-3.5" />
          {connected ? 'Ngắt kết nối' : 'Kết nối lại'}
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onSync(connector.platform);
          }}
          disabled={!connected || syncing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Đang đồng bộ…' : 'Đồng bộ ngay'}
        </button>
      </div>
    </article>
  );
}

export function IntegrationsHome() {
  const [selected, setSelected] = useState<Platform>('Agoda');
  const [syncingPlatform, setSyncingPlatform] = useState<Platform | 'all' | null>(null);
  const [connected, setConnected] = useState<Record<Platform, boolean>>({
    Google: true,
    Booking: true,
    Agoda: false,
    TripAdvisor: true,
  });

  const selectedConnector = connectors.find((connector) => connector.platform === selected) ?? connectors[0];
  const activeCount = Object.values(connected).filter(Boolean).length;
  const reviewVolume = useMemo(
    () =>
      connectors.map((connector) => ({
        label: connector.platform,
        value: reviews.filter((review) => review.platform === connector.platform).length,
        color: platformColors[connector.platform],
      })),
    [],
  );

  const syncPlatform = (platform: Platform) => {
    if (syncingPlatform) return;
    setSyncingPlatform(platform);
    window.setTimeout(() => {
      setSyncingPlatform(null);
      showFlashMessage(`Đã đồng bộ dữ liệu từ ${platform}.`);
    }, 1800);
  };

  const syncAll = () => {
    if (syncingPlatform) return;
    setSyncingPlatform('all');
    window.setTimeout(() => {
      setSyncingPlatform(null);
      showFlashMessage('Đã đồng bộ tất cả nguồn đang kết nối.');
    }, 2200);
  };

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Tích hợp"
        title="Trung tâm kết nối dữ liệu đánh giá"
        description="Theo dõi sức khỏe API, lịch đồng bộ và các nguồn đánh giá đang cần xác thực lại để dữ liệu bảng điều khiển luôn cập nhật."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => showFlashMessage('Quản lý token — mở flow xác thực lại OAuth/API key.')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            >
              <KeyRound className="h-4 w-4" />
              Quản lý token
            </button>
            <button
              type="button"
              onClick={syncAll}
              disabled={syncingPlatform !== null}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-70"
            >
              <RefreshCw className={`h-4 w-4 ${syncingPlatform === 'all' ? 'animate-spin' : ''}`} />
              {syncingPlatform === 'all' ? 'Đang đồng bộ…' : 'Đồng bộ tất cả'}
            </button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Cable} label="Nguồn đang hoạt động" value={`${activeCount}/4`} helper="Google, Booking, TripAdvisor đang trực tuyến" />
        <StatCard icon={Cloud} label="SLA đồng bộ" value="94%" helper="6 phiên gần nhất đạt chuẩn" tone="blue" />
        <StatCard icon={Database} label="Đánh giá mới hôm nay" value="72" helper="Tự động phân loại cảm xúc" />
        <StatCard icon={AlertTriangle} label="Cần xử lý" value="1" helper="Agoda cần kết nối lại token" tone="rose" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.9fr]">
        <div className="space-y-6">
          <Card>
          <SectionHeader title="Nguồn dữ liệu" description="Mỗi kết nối hiển thị trạng thái API, lịch đồng bộ và hành động nhanh." />
            <div className="grid gap-4 lg:grid-cols-2">
              {connectors.map((connector) => (
                <ConnectorCard
                  key={connector.platform}
                  connector={connector}
                  connected={connected[connector.platform]}
                  selected={selected === connector.platform}
                  onSelect={setSelected}
                  onToggle={(platform) => setConnected((current) => ({ ...current, [platform]: !current[platform] }))}
                  onSync={syncPlatform}
                  syncing={syncingPlatform === connector.platform}
                />
              ))}
            </div>
          </Card>

          <Card>
            <SectionHeader
              title="Lịch sử đồng bộ"
              description="Những sự kiện gần nhất từ các nền tảng đã kết nối."
              action={
                <Link href="/alerts" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
                  Xem cảnh báo
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
            <div className="space-y-3">
              {syncEvents.map((event) => (
                <div key={`${event.time}-${event.source}`} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-[72px_120px_1fr]">
                  <span className="text-sm font-semibold text-slate-500">{event.time}</span>
                  <span className="text-sm font-semibold text-slate-950">{event.source}</span>
                  <span className={cx('text-sm', event.type === 'error' ? 'text-red-700' : event.type === 'warning' ? 'text-amber-800' : 'text-slate-600')}>{event.message}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <SectionHeader title="Sức khỏe đồng bộ" description="Đường liền là tỷ lệ thành công, đường đứt là SLA mục tiêu." />
            <LineChart
              points={syncTrend}
              color="#059669"
              secondaryColor="#94a3b8"
              valueFormatter={(value) => `${Math.round(value)}%`}
              primaryLabel="Thành công"
              secondaryLabel="SLA mục tiêu"
            />
          </Card>

          <Card>
            <SectionHeader title="Đánh giá theo nguồn" description="Khối lượng dữ liệu đang đổ về bảng điều khiển." />
            <BarChart data={reviewVolume} activeLabel={selected} onSelect={(label) => setSelected(label as Platform)} />
          </Card>

          <Card className={selectedConnector.status === 'offline' || !connected[selected] ? 'border-red-200 bg-red-50/40' : undefined}>
            <SectionHeader title="Chi tiết kết nối" description={selectedConnector.label} />
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-lg bg-white p-4">
                <span className="rounded-lg bg-green-100 p-2 text-green-800">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-950">Quyền API</p>
                  <p className="mt-1 text-sm text-slate-600">{connected[selected] ? selectedConnector.apiScope : 'Token hết hạn hoặc chưa cấp quyền.'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-lg bg-white p-4">
                <span className="rounded-lg bg-blue-50 p-2 text-blue-700">
                  <Clock3 className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-950">Khuyến nghị vận hành</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {connected[selected]
                      ? 'Giữ lịch đồng bộ 15 phút/lần và bật cảnh báo khi tỷ lệ lỗi vượt 5%.'
                      : 'Kết nối lại tài khoản quản trị, sau đó chạy đồng bộ thủ công để bù dữ liệu thiếu.'}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
