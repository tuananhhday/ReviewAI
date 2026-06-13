'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Database, FileSpreadsheet, PlayCircle, Upload } from 'lucide-react';
import { analysisJobs, importBatches, reviewRecords } from '@/lib/demo-data';
import { DemoPageHeader } from '@/components/demo/DemoPageHeader';

type ImportStep = 'upload' | 'preview' | 'done';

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
        active || done ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-white text-slate-500',
      )}
    >
      {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <span className="h-2 w-2 rounded-full bg-current" />}
      {label}
    </span>
  );
}

export function ReviewImportWizard() {
  const [step, setStep] = useState<ImportStep>('upload');
  const [fileName, setFileName] = useState('reviews_google_demo.csv');
  const batch = importBatches[0];
  const job = analysisJobs[0];
  const previewRows = useMemo(() => reviewRecords.slice(0, 5), []);
  const isPreview = step === 'preview';
  const isDone = step === 'done';

  const chooseDemoFile = () => {
    setFileName('reviews_google_demo.csv');
    setStep('preview');
  };

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Import review"
        title="Nạp dữ liệu đánh giá"
        description="Kiểm tra file review trước khi tạo import batch và đưa vào hàng đợi phân tích AI."
        action={
          <Link href="/reviews" className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Quay lại review
          </Link>
        }
      />

      <div className="flex flex-wrap gap-2">
        <StepPill label="1. Chọn nguồn" active={step === 'upload'} done={isPreview || isDone} />
        <StepPill label="2. Preview" active={isPreview} done={isDone} />
        <StepPill label="3. Tạo batch" active={isDone} done={isDone} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-950">Nguồn dữ liệu</h2>
              <p className="mt-1 text-sm text-slate-500">CSV/JSON từ OTA hoặc export thủ công đều đi qua cùng import contract.</p>
            </div>
            <Upload className="h-5 w-5 text-emerald-700" />
          </div>

          <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center hover:border-emerald-300 hover:bg-emerald-50/40">
            <FileSpreadsheet className="h-10 w-10 text-emerald-700" />
            <span className="mt-3 text-sm font-semibold text-slate-950">{fileName}</span>
            <span className="mt-1 text-xs font-semibold text-slate-500">CSV, JSON, XLSX tối đa 20MB</span>
            <input
              type="file"
              accept=".csv,.json,.xlsx"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) setFileName(file.name);
                setStep('preview');
              }}
            />
          </label>

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={chooseDemoFile} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
              <FileSpreadsheet className="h-4 w-4" />
              Dùng file demo
            </button>
            <button
              type="button"
              onClick={() => setStep('preview')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Xem preview
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </Card>

        <Card className="bg-slate-50">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-950">Import batch</h2>
              <p className="mt-1 text-sm text-slate-500">{batch.id} · {batch.sourceType.toUpperCase()}</p>
            </div>
            <Database className="h-5 w-5 text-emerald-700" />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold text-slate-500">Rows</p>
              <p className="mt-1 text-2xl font-bold text-slate-950">{batch.totalRows.toLocaleString('vi-VN')}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold text-slate-500">Imported</p>
              <p className="mt-1 text-2xl font-bold text-slate-950">{batch.importedRows.toLocaleString('vi-VN')}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold text-slate-500">Job</p>
              <p className="mt-1 text-sm font-bold text-slate-950">{job.id}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold text-slate-500">Status</p>
              <p className="mt-1 text-sm font-bold text-emerald-700">{isDone ? 'queued' : batch.status}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStep('done')}
            disabled={!isPreview && !isDone}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <PlayCircle className="h-4 w-4" />
            Xác nhận import và chạy AI
          </button>
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-950">Preview review_records</h2>
            <p className="mt-1 text-sm text-slate-500">5 dòng đầu sau bước mapping vào contract chuẩn.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{fileName}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase text-slate-500">
                <th className="px-3 py-2">Review</th>
                <th className="px-3 py-2">Rating</th>
                <th className="px-3 py-2">Language</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Content</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {previewRows.map((row) => (
                <tr key={row.id}>
                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-950">{row.externalReviewId}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-slate-700">{row.normalizedRating}/5</td>
                  <td className="whitespace-nowrap px-3 py-3 text-slate-700">{row.language}</td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">{row.processingStatus}</span>
                  </td>
                  <td className="min-w-[360px] px-3 py-3 text-slate-600">{row.originalText}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {isDone && (
        <Card className="border-emerald-200 bg-emerald-50/50">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-emerald-950">Import đã sẵn sàng cho AI analysis</h2>
              <p className="mt-1 text-sm text-emerald-700">Batch {batch.id} đã nối với job {job.id}; bước kế tiếp là theo dõi tiến độ và xem issue clusters.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/ai-analysis" className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
                Theo dõi AI
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/recurring-issues" className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50">
                Xem issue clusters
              </Link>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
