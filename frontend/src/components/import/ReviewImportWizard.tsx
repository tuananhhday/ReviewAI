'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Bot, CheckCircle2, Database, FileSpreadsheet, PlayCircle, Upload } from 'lucide-react';
import { DemoPageHeader } from '@/components/demo/DemoPageHeader';
import type { PipelineRunResult, PipelineStepStatus } from '@/types/schema';

type ImportStep = 'upload' | 'preview' | 'done';
type ImportFormat = 'json' | 'csv';

interface PreviewRow {
  id: string;
  rating: string;
  language: string;
  status: string;
  content: string;
}

interface ImportResultSummary {
  importBatchId: string | null;
  totalRows: number;
  importedCount: number;
  failedCount: number;
  pipelineTriggered: boolean;
  pipeline: PipelineRunResult | null;
  source: 'backend' | 'mock';
}

const demoReviews = [
  {
    platformId: 'google',
    externalReviewId: 'demo-001',
    authorName: 'Khách demo 1',
    originalRating: '5',
    normalizedRating: '5',
    reviewText: 'Nhân viên thân thiện, phòng sạch và view biển tuyệt đẹp.',
    language: 'vi',
    reviewDate: '2026-06-10',
  },
  {
    platformId: 'booking',
    externalReviewId: 'demo-002',
    authorName: 'Khách demo 2',
    originalRating: '3',
    normalizedRating: '3',
    reviewText: 'Lựa chọn bữa sáng còn hạn chế so với chuẩn khu nghỉ dưỡng 5 sao.',
    language: 'vi',
    reviewDate: '2026-06-11',
  },
  {
    platformId: 'agoda',
    externalReviewId: 'demo-003',
    authorName: 'Khách demo 3',
    originalRating: '2',
    normalizedRating: '2',
    reviewText: 'Phòng gần đường khá ồn vào ban đêm, cách âm chưa tốt.',
    language: 'vi',
    reviewDate: '2026-06-12',
  },
];

const demoFileContent = JSON.stringify(demoReviews, null, 2);

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cx('rounded-lg border border-slate-200 bg-white p-5 shadow-sm', className)}>{children}</section>;
}

function StepPill({ active, done, label }: { active?: boolean; done?: boolean; label: string }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold',
        active || done ? 'border-emerald-200 bg-emerald-50/60 text-emerald-700' : 'border-slate-200 bg-white text-slate-500',
      )}
    >
      {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <span className="h-2 w-2 rounded-full bg-current" />}
      {label}
    </span>
  );
}

function formatFromName(name: string): ImportFormat {
  return name.toLowerCase().endsWith('.csv') ? 'csv' : 'json';
}

function sourceLabel(source: ImportResultSummary['source']) {
  return source === 'backend' ? 'Dữ liệu thật' : 'Dữ liệu mẫu';
}

function languageLabel(language: string) {
  if (language === 'vi') return 'Tiếng Việt';
  if (language === 'en') return 'Tiếng Anh';
  return language;
}

function rowStatusLabel(status: string) {
  if (status === 'imported') return 'Đã nhập';
  if (status === 'queued') return 'Đang chờ';
  return status;
}

function pipelineModeLabel(mode: PipelineRunResult['analysisMode']) {
  if (mode === 'fastapi-ai-service') return 'FastAPI AI';
  if (mode === 'rule-based-fallback') return 'Luật dự phòng';
  return 'Không rõ';
}

function pipelineStatusLabel(status: PipelineStepStatus) {
  if (status === 'completed') return 'Hoàn tất';
  if (status === 'completed_with_errors') return 'Hoàn tất có lỗi';
  if (status === 'failed') return 'Lỗi';
  if (status === 'running') return 'Đang chạy';
  if (status === 'skipped') return 'Bỏ qua';
  return 'Chưa rõ';
}

function pipelineStatusClass(status: PipelineStepStatus) {
  if (status === 'completed') return 'bg-green-100 text-green-800';
  if (status === 'completed_with_errors') return 'bg-amber-100 text-amber-800';
  if (status === 'failed') return 'bg-red-100 text-red-800';
  if (status === 'running') return 'bg-blue-100 text-blue-700';
  return 'bg-slate-100 text-slate-600';
}

function buildPreview(format: ImportFormat, content: string): PreviewRow[] {
  if (!content.trim()) return [];

  if (format === 'json') {
    try {
      const parsed = JSON.parse(content) as unknown;
      const rows = Array.isArray(parsed) ? parsed : [parsed];
      return rows.slice(0, 5).map((raw, index) => {
        const item = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
        return {
          id: String(item.externalReviewId ?? item.id ?? `row-${index + 1}`),
          rating: String(item.normalizedRating ?? item.originalRating ?? '-'),
          language: String(item.language ?? '-'),
          status: String(item.processingStatus ?? 'imported'),
          content: String(item.reviewText ?? item.originalText ?? ''),
        };
      });
    } catch {
      return [];
    }
  }

  const lines = content.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((header) => header.trim());
  return lines.slice(1, 6).map((line, index) => {
    const cells = line.split(',');
    const record: Record<string, string> = {};
    headers.forEach((header, position) => {
      record[header] = (cells[position] ?? '').trim();
    });
    return {
      id: record.externalReviewId || `row-${index + 1}`,
      rating: record.normalizedRating || record.originalRating || '-',
      language: record.language || '-',
      status: record.processingStatus || 'imported',
      content: record.reviewText || '',
    };
  });
}

export function ReviewImportWizard() {
  const [step, setStep] = useState<ImportStep>('upload');
  const [fileName, setFileName] = useState('danh-gia-google-demo.json');
  const [format, setFormat] = useState<ImportFormat>('json');
  const [content, setContent] = useState('');
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResultSummary | null>(null);

  const previewRows = useMemo(() => buildPreview(format, content), [format, content]);
  const isPreview = step === 'preview';
  const isDone = step === 'done';
  const canImport = (isPreview || isDone) && content.trim().length > 0 && !importing;

  const chooseDemoFile = () => {
    setFileName('danh-gia-google-demo.json');
    setFormat('json');
    setContent(demoFileContent);
    setResult(null);
    setImportError(null);
    setStep('preview');
  };

  const handleFile = async (file: File) => {
    const nextFormat = formatFromName(file.name);
    const text = await file.text();
    setFileName(file.name);
    setFormat(nextFormat);
    setContent(text);
    setResult(null);
    setImportError(null);
    setStep('preview');
  };

  const runImport = async () => {
    if (!content.trim()) return;
    setImporting(true);
    setImportError(null);

    try {
      const response = await fetch('/api/reviews/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format, content, runPipeline: true }),
      });

      if (!response.ok) throw new Error(`Request failed: ${response.status}`);

      const source = response.headers.get('x-data-source') === 'backend' ? 'backend' : 'mock';
      const payload = (await response.json()) as {
        import?: { importBatchId?: string | null; totalRows?: number; importedCount?: number; failedCount?: number };
        pipeline?: PipelineRunResult | null;
      };
      const importInfo = payload.import ?? {};

      setResult({
        importBatchId: importInfo.importBatchId ?? null,
        totalRows: importInfo.totalRows ?? previewRows.length,
        importedCount: importInfo.importedCount ?? 0,
        failedCount: importInfo.failedCount ?? 0,
        pipelineTriggered: Boolean(payload.pipeline),
        pipeline: payload.pipeline ?? null,
        source,
      });
      setStep('done');
    } catch {
      setImportError('Không thể import. Kiểm tra backend hoặc định dạng dữ liệu rồi thử lại.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Nhập đánh giá"
        title="Nạp dữ liệu đánh giá"
        description="Kiểm tra file đánh giá trước khi tạo lô nhập và đưa vào hàng đợi phân tích AI."
        action={
          <Link href="/reviews" className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Quay lại đánh giá
          </Link>
        }
      />

      <div className="flex flex-wrap gap-2">
        <StepPill label="1. Chọn nguồn" active={step === 'upload'} done={isPreview || isDone} />
        <StepPill label="2. Xem trước" active={isPreview} done={isDone} />
        <StepPill label="3. Tạo lô nhập" active={isDone} done={isDone} />
      </div>

      {importError && (
        <Card className="border-red-200 bg-red-50/60">
          <p className="text-sm font-semibold text-red-700">{importError}</p>
        </Card>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-950">Nguồn dữ liệu</h2>
              <p className="mt-1 text-sm text-slate-500">CSV/JSON từ OTA hoặc file xuất thủ công đều đi qua cùng hợp đồng nhập dữ liệu.</p>
            </div>
            <Upload className="h-5 w-5 text-emerald-700" />
          </div>

          <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center hover:border-emerald-300 hover:bg-emerald-50/40">
            <FileSpreadsheet className="h-10 w-10 text-emerald-700" />
            <span className="mt-3 text-sm font-semibold text-slate-950">{fileName}</span>
            <span className="mt-1 text-xs font-semibold text-slate-500">CSV hoặc JSON (mảng đánh giá), tối đa 20MB</span>
            <input
              type="file"
              accept=".csv,.json"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleFile(file);
              }}
            />
          </label>

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={chooseDemoFile} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
              <FileSpreadsheet className="h-4 w-4" />
              Dùng dữ liệu mẫu
            </button>
            <button
              type="button"
              onClick={() => setStep('preview')}
              disabled={!content.trim()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Xem trước
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </Card>

        <Card className="bg-slate-50">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-950">Lô nhập dữ liệu</h2>
              <p className="mt-1 text-sm text-slate-500">
                {result?.importBatchId ? `${result.importBatchId} · ${format.toUpperCase()}` : `Chưa tạo · ${format.toUpperCase()}`}
              </p>
            </div>
            <Database className="h-5 w-5 text-emerald-700" />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold text-slate-500">Số dòng</p>
              <p className="mt-1 text-2xl font-bold text-slate-950">{(result?.totalRows ?? previewRows.length).toLocaleString('vi-VN')}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold text-slate-500">Đã nhập</p>
              <p className="mt-1 text-2xl font-bold text-slate-950">{(result?.importedCount ?? 0).toLocaleString('vi-VN')}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold text-slate-500">Nguồn</p>
              <p className="mt-1 text-sm font-bold text-slate-950">{result ? sourceLabel(result.source) : '—'}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold text-slate-500">Quy trình AI</p>
              <p className="mt-1 text-sm font-bold text-emerald-700">
                {result ? (result.pipelineTriggered ? pipelineModeLabel(result.pipeline!.analysisMode) : 'Bỏ qua') : isDone ? 'Đang chờ' : '—'}
              </p>
            </div>
          </div>
          {result?.pipeline && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-white p-3">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-emerald-700" />
                  <p className="text-sm font-semibold text-slate-950">Tóm tắt pipeline AI</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${pipelineStatusClass(result.pipeline.status)}`}>
                  {pipelineStatusLabel(result.pipeline.status)}
                </span>
              </div>
              <div className="space-y-2">
                {result.pipeline.steps.slice(0, 5).map((step) => (
                  <div key={step.id} className="flex items-start justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-700">{step.label}</p>
                      {step.detail && <p className="mt-0.5 text-[11px] text-slate-500">{step.detail}</p>}
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${pipelineStatusClass(step.status)}`}>
                      {pipelineStatusLabel(step.status)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={runImport}
            disabled={!canImport}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <PlayCircle className="h-4 w-4" />
            {importing ? 'Đang nhập…' : 'Xác nhận nhập và chạy AI'}
          </button>
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-950">Xem trước bản ghi đánh giá</h2>
            <p className="mt-1 text-sm text-slate-500">5 dòng đầu sau bước ánh xạ vào hợp đồng dữ liệu chuẩn.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{fileName}</span>
        </div>
        {previewRows.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase text-slate-500">
                  <th className="px-3 py-2">Mã đánh giá</th>
                  <th className="px-3 py-2">Điểm</th>
                  <th className="px-3 py-2">Ngôn ngữ</th>
                  <th className="px-3 py-2">Trạng thái</th>
                  <th className="px-3 py-2">Nội dung</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {previewRows.map((row) => (
                  <tr key={row.id}>
                    <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-950">{row.id}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-700">{row.rating}/5</td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-700">{languageLabel(row.language)}</td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">{rowStatusLabel(row.status)}</span>
                    </td>
                    <td className="min-w-[360px] px-3 py-3 text-slate-600">{row.content}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
            Chọn file hoặc dùng dữ liệu mẫu để xem trước. JSON phải là một mảng đánh giá.
          </p>
        )}
      </Card>

      {isDone && result && (
        <Card className="border-emerald-200 bg-emerald-50/50">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-emerald-950">
                Đã nhập {result.importedCount}/{result.totalRows} đánh giá
                {result.failedCount > 0 ? ` (${result.failedCount} lỗi)` : ''}
              </h2>
              <p className="mt-1 text-sm text-emerald-700">
                {result.source === 'backend'
                  ? `Lô ${result.importBatchId ?? 'mới'} đã lưu vào CSDL${result.pipelineTriggered ? ` và pipeline ${pipelineModeLabel(result.pipeline!.analysisMode)} đã chạy.` : '.'}`
                  : 'Đang dùng dữ liệu mẫu (backend chưa sẵn sàng).'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/reviews" className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
                Xem đánh giá mới
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/recurring-issues" className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50">
                Xem cụm vấn đề
              </Link>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
