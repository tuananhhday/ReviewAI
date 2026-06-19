'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ReviewAILogo } from '../brand/ReviewAILogo';
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  FileCheck2,
  FileText,
  Filter,
  Lightbulb,
  Send,
  Settings2,
  Share2,
  Star,
  Trash2,
} from 'lucide-react';
import { importBatches, platformSummary, recommendationRecords, reports, sentimentSummary, trendData } from '@/lib/demo-data';
import { BarChart, DonutChart, LineChart } from './DemoCharts';
import { DemoPageHeader } from './DemoPageHeader';
import { showFlashMessage } from '@/lib/ui-feedback';

type Report = (typeof reports)[number];

const reportTypes = ['Tổng quan', 'Phân tích AI', 'Đối thủ', 'Ưu tiên hành động'];
const exportSections = ['KPI tổng quan', 'Điểm đánh giá theo thời gian', 'Cảm xúc và nền tảng', 'Đánh giá tiêu biểu', 'Hành động ưu tiên'];
const importedReviewCount = importBatches.reduce((sum, batch) => sum + batch.importedRows, 0);
const reportPriorities = recommendationRecords.map((item) => ({
  id: item.id,
  title: item.title,
  owner: item.owner,
  expected: item.expectedOutcome,
  priorityScore: item.priorityScore,
}));
const highPriorityCount = reportPriorities.filter((item) => item.priorityScore >= 400).length;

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

function statusClass(status: string) {
  if (status.includes('Sẵn')) return 'bg-green-100 text-green-800';
  if (status.includes('gửi')) return 'bg-blue-100 text-blue-700';
  return 'bg-amber-100 text-amber-800';
}

function downloadReport(report: Report, format = 'pdf') {
  const blob = new Blob(
    [
      `Báo cáo ReviewAI\n${report.name}\nKỳ báo cáo: ${report.range}\nĐiểm đánh giá: ${report.score}\n\nĐiểm nổi bật:\n- Đánh giá tiêu cực tập trung quanh vấn đề phòng ồn.\n- Độ đa dạng bữa sáng là vấn đề lặp lại.\n- Hàng đợi nhận phòng cần bổ sung nhân sự vận hành.`,
    ],
    { type: format === 'pdf' ? 'application/pdf' : 'text/plain' },
  );
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${report.id}.${format}`;
  anchor.click();
  URL.revokeObjectURL(url);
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

function ReportRow({ report, selected, onSelect }: { report: Report; selected?: boolean; onSelect: (id: string) => void }) {
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onSelect(report.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(report.id);
        }
      }}
      className={cx(
        'cursor-pointer rounded-lg border bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-sm',
        selected ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 text-left">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{report.id}</p>
          <h2 className="mt-1 font-semibold text-slate-950">{report.name}</h2>
          <p className="mt-1 text-sm text-slate-500">{report.range}</p>
        </div>
        <Badge className={statusClass(report.status)}>{report.status}</Badge>
      </div>
      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <span className="rounded-lg bg-slate-50 p-3">
          <b className="block text-slate-950">{report.score}</b>
          Điểm trung bình
        </span>
        <span className="rounded-lg bg-slate-50 p-3">
          <b className="block text-slate-950">4</b>
          Nền tảng
        </span>
        <span className="rounded-lg bg-slate-50 p-3">
          <b className="block text-slate-950">3</b>
          Nhận định chính
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/reports/detail"
          onClick={(event) => event.stopPropagation()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Eye className="h-3.5 w-3.5" />
          Xem chi tiết
        </Link>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            downloadReport(report);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
        >
          <Download className="h-3.5 w-3.5" />
          Tải PDF
        </button>
      </div>
    </article>
  );
}

function ReportPreview({ report }: { report: Report }) {
  return (
    <Card>
      <SectionHeader
        title="Bản xem nhanh"
        description={report.name}
        action={
          <button type="button" onClick={() => downloadReport(report)} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            <Download className="h-4 w-4" />
            Tải PDF
          </button>
        }
      />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard icon={Star} label="Điểm đánh giá" value={String(report.score)} helper={report.range} />
        <StatCard icon={FileText} label="Đánh giá" value={importedReviewCount.toLocaleString('vi-VN')} helper="Tổng hợp từ lô nhập" tone="blue" />
        <StatCard icon={Lightbulb} label="Hành động" value={String(reportPriorities.length)} helper={`${highPriorityCount} ưu tiên cao`} tone="amber" />
      </div>
      <div className="mt-6">
        <LineChart
          points={trendData['7d'].map((item) => ({ label: item.label, value: item.rating }))}
          color="#059669"
          valueFormatter={(value) => `${value.toFixed(1)} sao`}
        />
      </div>
    </Card>
  );
}

export function ReportsHome() {
  const [selectedId, setSelectedId] = useState(reports[0].id);
  const [showFilters, setShowFilters] = useState(false);
  const selected = reports.find((item) => item.id === selectedId) ?? reports[0];

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Báo cáo"
        title="Lịch sử và xuất báo cáo quản trị"
        description="Tổng hợp KPI, insight AI, biểu đồ xu hướng và hành động ưu tiên thành bộ báo cáo sẵn gửi cho ban quản lý."
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/reports/bulk-export" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
              <Share2 className="h-4 w-4" />
              Xuất hàng loạt
            </Link>
            <Link href="/reports/export-pdf" className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
              <Download className="h-4 w-4" />
              Tạo báo cáo PDF
            </Link>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={FileCheck2} label="Báo cáo sẵn sàng" value="12" helper="3 báo cáo mới trong tháng" />
        <StatCard icon={Send} label="Đã gửi" value="8" helper="Gửi qua email quản lý" tone="blue" />
        <StatCard icon={Clock3} label="Lịch tự động" value="08:00" helper="Tóm tắt hằng ngày" tone="amber" />
        <StatCard icon={BarChart3} label="Điểm gần nhất" value={String(selected.score)} helper={selected.name} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.25fr]">
        <div className="space-y-6">
          <Card>
            <SectionHeader
              title="Danh sách báo cáo"
              description="Chọn báo cáo để xem trước, tải về hoặc đi tới chi tiết."
              action={
                <button
                  type="button"
                  onClick={() => setShowFilters((value) => !value)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Filter className="h-4 w-4" />
                  {showFilters ? 'Ẩn lọc' : 'Lọc'}
                </button>
              }
            />
            {showFilters && (
              <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
                Lọc theo loại báo cáo, trạng thái và khoảng thời gian — chọn báo cáo bên dưới để xem trước.
              </div>
            )}
            <div className="space-y-3">
              {reports.map((report) => (
                <ReportRow key={report.id} report={report} selected={selected.id === report.id} onSelect={setSelectedId} />
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <ReportPreview report={selected} />
          <Card>
            <SectionHeader title="Cấu trúc báo cáo" description="Các phần nội dung sẽ được đóng gói trong file xuất." />
            <div className="grid gap-3 sm:grid-cols-2">
              {exportSections.map((section) => (
                <div key={section} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 text-sm font-medium text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  {section}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function ReportDetailHome() {
  const report = reports[0];
  const topPriority = reportPriorities[0];

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Báo cáo chi tiết"
        title={report.name}
        description="Xem bản báo cáo hoàn chỉnh trước khi chia sẻ, gồm dữ liệu nguồn, phân tích AI và danh sách hành động."
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/reports" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
              Quay lại
            </Link>
            <button type="button" onClick={() => downloadReport(report)} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
              <Download className="h-4 w-4" />
              Tải PDF
            </button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CalendarDays} label="Kỳ báo cáo" value="7 ngày" helper={report.range} />
        <StatCard icon={Star} label="Điểm đánh giá" value={String(report.score)} helper="+0.2 so với kỳ trước" />
        <StatCard icon={FileText} label="Đánh giá đã phân tích" value={importedReviewCount.toLocaleString('vi-VN')} helper="Đã loại trùng dữ liệu" tone="blue" />
        <StatCard icon={Lightbulb} label="Ưu tiên cao" value={String(highPriorityCount)} helper="Cần xử lý trong 72h" tone="rose" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.9fr]">
        <div className="space-y-6">
          <Card>
            <SectionHeader title="Điểm đánh giá theo thời gian" description="Kèm mốc dữ liệu để quản lý hiểu biến động điểm số." />
            <LineChart
              points={trendData['7d'].map((item) => ({ label: item.label, value: item.rating, secondary: 4.2 }))}
              color="#059669"
              secondaryColor="#94a3b8"
              valueFormatter={(value) => `${value.toFixed(1)} sao`}
              primaryLabel="Kỳ báo cáo"
              secondaryLabel="Mục tiêu"
            />
          </Card>

          <Card>
            <SectionHeader title="Hành động ưu tiên" description="Những việc nên đưa vào kế hoạch vận hành tuần tới." />
            <div className="space-y-3">
              {reportPriorities.map((priority) => (
                <div key={priority.id} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_120px_120px] sm:items-center">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{priority.id} · {priority.owner}</p>
                    <h2 className="mt-1 font-semibold text-slate-950">{priority.title}</h2>
                  </div>
                  <Badge className="bg-green-100 text-green-800">{priority.expected}</Badge>
                  <Link href="/priorities" className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    Mở việc
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <SectionHeader title="Cảm xúc" description="Tỷ lệ cảm xúc trong kỳ." />
            <DonutChart data={sentimentSummary()} />
          </Card>

          <Card>
            <SectionHeader title="Nền tảng" description="Tỷ trọng review theo nguồn." />
            <BarChart data={platformSummary()} />
          </Card>

          <Card>
            <SectionHeader title="Nhận định nổi bật" description={topPriority.owner} />
            <p className="text-sm leading-6 text-slate-600">
              {topPriority.title}. Tác động dự kiến: <span className="font-semibold text-slate-950">{topPriority.expected}</span>.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function ReportExportHome() {
  const [selectedType, setSelectedType] = useState(reportTypes[0]);
  const [format, setFormat] = useState<'pdf' | 'txt'>('pdf');
  const [sections, setSections] = useState(() => new Set(exportSections));
  const report = reports[0];
  const completion = useMemo(() => Math.round((sections.size / exportSections.length) * 100), [sections]);

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Xuất PDF"
        title="Tạo báo cáo chia sẻ cho ban quản lý"
        description="Chọn loại báo cáo, phạm vi nội dung và định dạng trước khi xuất file."
        action={
          <button type="button" onClick={() => downloadReport(report, format)} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
            <Download className="h-4 w-4" />
            Xuất báo cáo
          </button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.2fr]">
        <div className="space-y-6">
          <Card>
            <SectionHeader title="Cấu hình xuất" description="Các tùy chọn này mô phỏng luồng export thật." />
            <div className="space-y-5">
              <div>
                <label className="text-sm font-semibold text-slate-700">Loại báo cáo</label>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {reportTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      className={cx('rounded-lg border px-3 py-2 text-sm font-semibold transition', selectedType === type ? 'border-emerald-300 bg-emerald-50/40 text-emerald-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50')}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">Định dạng</label>
                <div className="mt-2 inline-flex rounded-lg border border-slate-200 bg-white p-1">
                  {(['pdf', 'txt'] as const).map((item) => (
                    <button key={item} type="button" onClick={() => setFormat(item)} className={cx('rounded-md px-4 py-2 text-sm font-semibold uppercase', format === item ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100')}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">Nội dung bao gồm</label>
                <div className="mt-2 space-y-2">
                  {exportSections.map((section) => (
                    <label key={section} className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={sections.has(section)}
                        onChange={() =>
                          setSections((current) => {
                            const next = new Set(current);
                            if (next.has(section)) next.delete(section);
                            else next.add(section);
                            return next;
                          })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      {section}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <SectionHeader
              title="Xem trước báo cáo"
              description={`${selectedType} · ${report.range}`}
              action={<Badge className="bg-green-100 text-green-800">{completion}% nội dung</Badge>}
            />
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5">
              <div className="rounded-lg bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                  <div>
                    <ReviewAILogo variant="full-light" size="footer" label="ReviewAI Trí tuệ du lịch" />
                    <h2 className="mt-1 text-xl font-bold text-slate-950">{selectedType}</h2>
                    <p className="mt-1 text-sm text-slate-500">{report.range}</p>
                  </div>
                  <FileText className="h-8 w-8 text-emerald-600" />
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <span className="rounded-lg bg-slate-50 p-3 text-sm">
                    <b className="block text-2xl text-slate-950">{report.score}</b>
                    Điểm
                  </span>
                  <span className="rounded-lg bg-slate-50 p-3 text-sm">
                    <b className="block text-2xl text-slate-950">{importedReviewCount.toLocaleString('vi-VN')}</b>
                    Đánh giá mẫu
                  </span>
                  <span className="rounded-lg bg-slate-50 p-3 text-sm">
                    <b className="block text-2xl text-slate-950">{reportPriorities.length}</b>
                    Hành động
                  </span>
                </div>
                <div className="mt-5 h-32 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
                  Biểu đồ, nhận định AI và danh sách hành động sẽ được đóng gói vào file xuất.
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <SectionHeader title="Hành động sau khi xuất" description="Chuẩn bị sẵn các bước tiếp theo cho đội vận hành." />
            <div className="grid gap-3 sm:grid-cols-3">
              <button type="button" onClick={() => showFlashMessage('Báo cáo sẽ được gửi qua email quản lý — cần tích hợp email API.')} className="rounded-lg border border-slate-200 bg-white p-4 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <Send className="mb-2 h-5 w-5 text-emerald-600" />
                Gửi email
              </button>
              <button type="button" onClick={() => showFlashMessage('Đã lên lịch gửi báo cáo hàng tuần lúc 08:00.')} className="rounded-lg border border-slate-200 bg-white p-4 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <Settings2 className="mb-2 h-5 w-5 text-blue-600" />
                Lên lịch
              </button>
              <Link href="/reports/confirm-delete" className="rounded-lg border border-red-200 bg-red-50 p-4 text-left text-sm font-semibold text-red-700 hover:bg-red-100">
                <Trash2 className="mb-2 h-5 w-5" />
                Xóa bản nháp
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
