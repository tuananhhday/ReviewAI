'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  ClipboardList,
  Lightbulb,
  MessageSquareText,
  PlayCircle,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  analysisJobs as seedAnalysisJobs,
  aspectCatalog,
  aspectSentimentSummary as aspects,
  getIssueEvidence,
  issueClusters,
  modelRuns as seedModelRuns,
  promptVersions as seedPromptVersions,
  type Sentiment,
} from '@/lib/demo-data';
import type { IssueView } from '@/services/issues';
import type {
  AnalysisJob,
  ModelRun,
  PipelineRunResult,
  PipelineStepStatus,
  PlatformCode,
  PromptVersion,
  ReviewIssueMapping,
  ReviewRecord,
} from '@/types/schema';
import { BarChart, RadarChart, StackedBarChart } from './DemoCharts';
import { DemoPageHeader } from './DemoPageHeader';
import { KineticDotsLoader } from '@/components/ui/KineticDotsLoader';

const severityLabel = {
  critical: 'Cao',
  high: 'Cao',
  medium: 'Trung bình',
  low: 'Thấp',
} as const;

interface EvidenceReview {
  id: string;
  author: string;
  platform: string;
  date: string;
  rating: number;
  sentiment: Sentiment;
  content: string;
  quote?: string;
}

interface NormalizedIssue {
  id: string;
  title: string;
  aspect: string;
  frequency: number;
  impact: number;
  severity: (typeof severityLabel)[keyof typeof severityLabel];
  reviews: string[];
  summary: string;
  recency: number;
  ratingImpact: number;
  evidenceReviews: EvidenceReview[];
  status: string;
}

interface AnalysisOverviewResponse {
  jobs: AnalysisJob[];
  modelRuns: ModelRun[];
  promptVersions: PromptVersion[];
  aspects?: any[];
  evidence?: any[];
}

interface AnalysisRunResponse {
  job: AnalysisJob;
  modelRuns: ModelRun[];
  pipeline: PipelineRunResult | null;
}

const platformLabelByCode: Record<PlatformCode, string> = {
  google: 'Google',
  booking: 'Booking',
  agoda: 'Agoda',
  tripadvisor: 'TripAdvisor',
};

function ratingToSentiment(rating: number): Sentiment {
  if (rating >= 4) return 'positive';
  if (rating <= 2.5) return 'negative';
  return 'neutral';
}

function analysisStatusLabel(status: string | undefined) {
  if (status === 'completed') return 'Đã hoàn tất';
  if (status === 'completed_with_errors') return 'Hoàn tất có lỗi';
  if (status === 'running') return 'Đang chạy';
  if (status === 'failed') return 'Lỗi';
  return 'Đang chờ';
}

function pipelineModeLabel(mode: PipelineRunResult['analysisMode'] | undefined) {
  if (mode === 'fastapi-ai-service') return 'FastAPI AI';
  if (mode === 'rule-based-fallback') return 'Luật dự phòng';
  return 'Chưa chạy';
}

function pipelineStatusLabel(status: PipelineStepStatus | undefined) {
  if (status === 'completed') return 'Hoàn tất';
  if (status === 'completed_with_errors') return 'Hoàn tất có lỗi';
  if (status === 'failed') return 'Lỗi';
  if (status === 'running') return 'Đang chạy';
  if (status === 'skipped') return 'Bỏ qua';
  return 'Chưa rõ';
}

function pipelineStatusClass(status: PipelineStepStatus | undefined) {
  if (status === 'completed') return 'bg-green-100 text-green-800';
  if (status === 'completed_with_errors') return 'bg-amber-100 text-amber-800';
  if (status === 'failed') return 'bg-red-100 text-red-800';
  if (status === 'running') return 'bg-blue-100 text-blue-700';
  return 'bg-slate-100 text-slate-600';
}

function recordToEvidence(
  mapping: ReviewIssueMapping,
  review: ReviewRecord | undefined,
): EvidenceReview {
  const rating = review?.normalizedRating ?? 0;
  return {
    id: review?.id ?? mapping.reviewId,
    author: review?.author ?? 'Khách ẩn danh',
    platform: review ? platformLabelByCode[review.platformId] ?? 'Khác' : 'Khác',
    date: (review?.reviewDate ?? '').slice(0, 10),
    rating,
    sentiment: ratingToSentiment(rating),
    content: review?.originalText ?? mapping.evidenceQuote,
    quote: mapping.evidenceQuote,
  };
}

function mapIssueView(view: IssueView): NormalizedIssue {
  const evidenceReviews = view.evidence.map((item) =>
    recordToEvidence(item.mapping, item.review),
  );

  return {
    id: view.issue.id,
    title: view.issue.title,
    aspect: view.aspect?.name ?? view.issue.aspectId,
    frequency: view.issue.reviewCount,
    impact: view.issue.impactScore,
    severity: severityLabel[view.issue.severity],
    reviews: view.evidence.map((item) => item.mapping.reviewId),
    summary: view.issue.summary,
    recency: view.issue.recencyScore,
    ratingImpact: view.issue.ratingImpactScore,
    evidenceReviews,
    status: view.issue.status ?? 'open',
  };
}

const fallbackRecurringIssues: NormalizedIssue[] = issueClusters.map((issue) =>
  mapIssueView({
    issue,
    aspect: aspectCatalog.find((item) => item.id === issue.aspectId),
    evidence: getIssueEvidence(issue.id),
  }),
);

type IssueItem = NormalizedIssue;

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

function issueConfidence(issue: IssueItem) {
  if (issue.severity === 'Cao' && issue.reviews.length <= 2) return 63;
  if (issue.severity === 'Cao') return 72;
  return 84;
}

function issueQueueScore(issue: IssueItem) {
  const severityScore = issue.severity === 'Cao' ? 35 : 18;
  return severityScore + issue.impact * 5 + issue.frequency + (100 - issueConfidence(issue));
}

const aiEvidence = [
  {
    aspect: 'Phòng',
    confidence: 78,
    reason: 'Cụm phàn nàn về tiếng ồn xuất hiện ở nhiều đánh giá điểm thấp.',
    reviews: ['RV-1003: Phòng gần đường khá ồn vào ban đêm.', 'RV-1009: Đêm mất ngủ vì tiếng xe và tiếng nhạc từ đường.'],
  },
  {
    aspect: 'Bữa sáng',
    confidence: 74,
    reason: 'Nội dung nhắc đến ít lựa chọn và thiếu món địa phương lặp lại trong nhóm đánh giá quốc tế.',
    reviews: ['RV-1002: Lựa chọn bữa sáng còn hạn chế.', 'RV-1008: Bữa sáng cần thêm món địa phương và trái cây tươi.'],
  },
  {
    aspect: 'Nhân viên',
    confidence: 88,
    reason: 'Đánh giá tích cực nhắc trực tiếp đến hỗ trợ nhanh và thái độ chuyên nghiệp.',
    reviews: ['RV-1001: Nhân viên thân thiện, hỗ trợ nhanh.', 'RV-1007: Lễ tân xử lý yêu cầu đổi phòng rất nhanh.'],
  },
];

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

function IssueBadge({ issue, status }: { issue: IssueItem; status?: string }) {
  const confidence = issueConfidence(issue);
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Badge className={issue.severity === 'Cao' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}>{issue.severity}</Badge>
      <Badge className={confidence < 70 ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}>AI {confidence}%</Badge>
      {status && <Badge className={status === 'Đã duyệt' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-700'}>{status}</Badge>}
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
    <Card className={cx(tone === 'risk' && 'border-red-200 bg-red-50/40', tone === 'good' && 'border-green-200 bg-green-50/40')}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{value}</p>
          <p className={cx('mt-2 text-sm font-semibold', tone === 'risk' ? 'text-red-700' : tone === 'good' ? 'text-green-700' : 'text-slate-600')}>
            {note}
          </p>
        </div>
        <div className={cx('rounded-lg p-2', tone === 'risk' ? 'bg-red-100 text-red-700' : tone === 'good' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-700')}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

function RelatedReviewList({ items }: { items: EvidenceReview[] }) {
  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
        Chưa có đánh giá minh chứng cho cụm vấn đề này.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((review) => (
        <article key={review.id} className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-slate-950">{review.author}</p>
              <p className="mt-0.5 text-xs text-slate-500">{[review.platform, review.date].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge className={review.sentiment === 'negative' ? 'bg-red-100 text-red-800' : review.sentiment === 'neutral' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}>
                {review.sentiment === 'negative' ? 'Tiêu cực' : review.sentiment === 'neutral' ? 'Trung tính' : 'Tích cực'}
              </Badge>
              <Badge className="bg-amber-100 text-amber-800">{review.rating} sao</Badge>
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-700">{review.content}</p>
        </article>
      ))}
    </div>
  );
}

export function AiAnalysisHome() {
  const [overview, setOverview] = useState<AnalysisOverviewResponse>({
    jobs: seedAnalysisJobs,
    modelRuns: seedModelRuns,
    promptVersions: seedPromptVersions,
    aspects: [],
    evidence: [],
  });
  const [analysisSource, setAnalysisSource] = useState<'backend' | 'mock'>('mock');
  const [analysisLoading, setAnalysisLoading] = useState(true);
  const [analysisRunning, setAnalysisRunning] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [pipeline, setPipeline] = useState<PipelineRunResult | null>(null);

  const activeAspects = useMemo(() => {
    if (analysisSource === 'backend' && overview.aspects && overview.aspects.length > 0) {
      return overview.aspects;
    }
    return aspects;
  }, [analysisSource, overview.aspects]);

  const activeEvidence = useMemo(() => {
    if (analysisSource === 'backend' && overview.evidence && overview.evidence.length > 0) {
      return overview.evidence;
    }
    return aiEvidence;
  }, [analysisSource, overview.evidence]);

  const weakest = useMemo(() => {
    if (activeAspects.length === 0) return { name: '—', score: 0, negative: 0, positive: 0 };
    return [...activeAspects].sort((a, b) => a.score - b.score)[0];
  }, [activeAspects]);

  const strongest = useMemo(() => {
    if (activeAspects.length === 0) return { name: '—', score: 0, negative: 0, positive: 0 };
    return [...activeAspects].sort((a, b) => b.score - a.score)[0];
  }, [activeAspects]);

  const negativeHotspots = useMemo(() => {
    return activeAspects.filter((item) => item.negative >= 23);
  }, [activeAspects]);

  const averageScore = useMemo(() => {
    if (activeAspects.length === 0) return '0.0';
    return (activeAspects.reduce((sum, item) => sum + item.score, 0) / activeAspects.length).toFixed(1);
  }, [activeAspects]);

  const latestJob = overview.jobs[0] ?? seedAnalysisJobs[0];
  const modelRunCount = overview.modelRuns.length;
  const activePromptCount = overview.promptVersions.filter((item) => item.status === 'active').length;
  const completedSteps = pipeline?.steps.filter((step) => step.status === 'completed').length ?? 0;

  useEffect(() => {
    let active = true;

    fetch('/api/analysis')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        const source = response.headers.get('x-data-source') === 'backend' ? 'backend' : 'mock';
        const data = (await response.json()) as AnalysisOverviewResponse;
        if (!active) return;
        setOverview({
          jobs: data.jobs.length > 0 ? data.jobs : seedAnalysisJobs,
          modelRuns: data.modelRuns,
          promptVersions: data.promptVersions.length > 0 ? data.promptVersions : seedPromptVersions,
          aspects: data.aspects,
          evidence: data.evidence,
        });
        setAnalysisSource(source);
        setAnalysisError(null);
      })
      .catch(() => {
        if (!active) return;
        setOverview({
          jobs: seedAnalysisJobs,
          modelRuns: seedModelRuns,
          promptVersions: seedPromptVersions,
          aspects: [],
          evidence: [],
        });
        setAnalysisSource('mock');
        setAnalysisError('Không tải được dấu vết AI trực tiếp, đang hiển thị dữ liệu mẫu.');
      })
      .finally(() => {
        if (active) setAnalysisLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const runPipeline = async () => {
    if (analysisRunning) return;
    setAnalysisRunning(true);
    setAnalysisError(null);

    try {
      const response = await fetch('/api/analysis/run', { method: 'POST' });
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);

      const source = response.headers.get('x-data-source') === 'backend' ? 'backend' : 'mock';
      const data = (await response.json()) as AnalysisRunResponse;

      setPipeline(data.pipeline);
      setAnalysisSource(source);
      setOverview((current) => ({
        jobs: [data.job, ...current.jobs.filter((job) => job.id !== data.job.id)],
        modelRuns: [
          ...data.modelRuns,
          ...current.modelRuns.filter((run) => run.analysisJobId !== data.job.id),
        ],
        promptVersions: current.promptVersions,
        aspects: current.aspects,
        evidence: current.evidence,
      }));

      // Refresh overview data (including new aspects and evidence)
      if (source === 'backend') {
        const refreshResponse = await fetch('/api/analysis');
        if (refreshResponse.ok) {
          const refreshData = (await refreshResponse.json()) as AnalysisOverviewResponse;
          setOverview((current) => ({
            ...current,
            aspects: refreshData.aspects,
            evidence: refreshData.evidence,
          }));
        }
      }
    } catch {
      setAnalysisError('Không chạy được pipeline AI. Kiểm tra backend/FastAPI rồi thử lại.');
    } finally {
      setAnalysisRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Phân tích AI"
        title="Phân tích cảm xúc và khía cạnh dịch vụ"
        description="Gom cảm xúc theo khía cạnh, phát hiện điểm yếu vận hành và chuyển nhận định thành hành động ưu tiên."
        action={
          <Link href="/recurring-issues" className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800">
            <Target className="h-4 w-4" />
            Xem vấn đề lặp lại
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Điểm dịch vụ TB" value={`${averageScore}/10`} note="Dựa trên 6 khía cạnh chính" icon={<Sparkles className="h-5 w-5" />} tone="good" />
        <StatCard label="Điểm yếu nhất" value={weakest.name} note={`${weakest.score}/10 · ${weakest.negative}% tiêu cực`} icon={<TrendingDown className="h-5 w-5" />} tone="risk" />
        <StatCard label="Điểm mạnh nhất" value={strongest.name} note={`${strongest.score}/10 · ${strongest.positive}% tích cực`} icon={<TrendingUp className="h-5 w-5" />} tone="good" />
      </div>

      <Card>
        <SectionHeader
          title="Dấu vết xử lý AI"
          description="Theo dõi tác vụ phân tích, lần chạy mô hình và phiên bản mẫu lệnh để kiểm tra kết quả AI có nguồn gốc rõ ràng."
          action={
            <button
              type="button"
              onClick={runPipeline}
              disabled={analysisRunning}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <PlayCircle className="h-4 w-4" />
              {analysisRunning ? 'Đang chạy pipeline…' : 'Chạy pipeline AI'}
            </button>
          }
        />
        {(analysisLoading || analysisError || analysisSource === 'mock') && (
          <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-sm font-semibold text-slate-700">
              {analysisLoading
                ? 'Đang tải dấu vết AI…'
                : analysisError ?? 'Đang hiển thị dữ liệu mẫu; backend chưa trả dữ liệu thật.'}
            </p>
          </div>
        )}
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500">Tác vụ phân tích</p>
            <p className="mt-1 text-2xl font-bold text-slate-950">{analysisStatusLabel(latestJob?.status)}</p>
            <p className="mt-1 text-sm text-slate-600">{latestJob?.processedReviews ?? 0}/{latestJob?.totalReviews ?? 0} đánh giá đã xử lý</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500">Lần chạy mô hình</p>
            <p className="mt-1 text-2xl font-bold text-slate-950">{modelRunCount}</p>
            <p className="mt-1 text-sm text-slate-600">Khía cạnh, cảm xúc, gom cụm, khuyến nghị</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500">Phiên bản mẫu lệnh</p>
            <p className="mt-1 text-2xl font-bold text-slate-950">{activePromptCount}</p>
            <p className="mt-1 text-sm text-slate-600">Mẫu lệnh đang dùng cho MVP</p>
          </div>
        </div>
        {pipeline && (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-emerald-950">Pipeline vừa chạy: {pipelineModeLabel(pipeline.analysisMode)}</p>
                <p className="mt-1 text-xs font-semibold text-emerald-700">
                  {completedSteps}/{pipeline.steps.length} bước hoàn tất · job {pipeline.analysisJobId ?? 'chưa có mã'}
                </p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${pipelineStatusClass(pipeline.status)}`}>
                {pipelineStatusLabel(pipeline.status)}
              </span>
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              {pipeline.steps.map((step) => (
                <div key={step.id} className="rounded-lg border border-emerald-100 bg-white p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-700">{step.label}</p>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${pipelineStatusClass(step.status)}`}>
                      {pipelineStatusLabel(step.status)}
                    </span>
                  </div>
                  {step.detail && <p className="mt-2 text-xs text-slate-500">{step.detail}</p>}
                  {step.error && <p className="mt-2 text-xs font-semibold text-red-700">{step.error}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(360px,0.7fr)]">
        <div className="space-y-6">
          <Card>
            <SectionHeader title="Cảm xúc theo khía cạnh" description="Tỷ lệ tích cực, trung tính và tiêu cực trên từng chủ đề dịch vụ." />
            <StackedBarChart data={activeAspects.map((item) => ({ label: item.name, positive: item.positive, neutral: item.neutral, negative: item.negative }))} />
            <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-green-500" />Tích cực</span>
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-amber-400" />Trung tính</span>
              <span className="inline-flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-red-600" />Tiêu cực</span>
            </div>
          </Card>

          <Card>
            <SectionHeader title="Điểm dịch vụ theo radar" description="Tổng hợp chất lượng theo các khía cạnh cốt lõi." />
            <RadarChart labels={activeAspects.map((item) => item.name)} series={[{ name: 'ReviewAI Resort', color: '#059669', values: activeAspects.map((item) => item.score) }]} />
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-red-200 bg-red-50/40">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-red-100 p-2 text-red-700"><AlertTriangle className="h-5 w-5" /></div>
              <div>
                <h2 className="font-semibold text-slate-950">Điểm cần ưu tiên</h2>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  {weakest.name} đang có điểm {weakest.score}/10, liên quan trực tiếp đến sentiment tiêu cực và nên được chuyển thành hành động ưu tiên.
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <SectionHeader title="Hotspot tiêu cực" description="Các khía cạnh có tỷ lệ tiêu cực cao." />
            <div className="space-y-3">
              {negativeHotspots.map((item) => (
                <div key={item.name} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-slate-950">{item.name}</p>
                    <Badge className="bg-red-100 text-red-800">{item.negative}% tiêu cực</Badge>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-red-600" style={{ width: `${item.negative}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionHeader title="Bằng chứng cho nhận định AI" description="Đánh giá gốc và lý do phân loại giúp kiểm chứng kết luận AI." />
            <div className="space-y-3">
              {activeEvidence.map((item) => (
                <details key={item.aspect} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <summary className="cursor-pointer list-none">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-950">{item.aspect}</p>
                        <p className="mt-1 text-xs text-slate-500">{item.reason}</p>
                      </div>
                      <Badge className={item.confidence < 80 ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}>
                        AI chắc chắn {item.confidence}%
                      </Badge>
                    </div>
                  </summary>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-600">
                    {item.reviews.map((review: any) => (
                      <li key={review}>{review}</li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </Card>

          <Card className="border-emerald-200 bg-emerald-50/50">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700"><Bot className="h-5 w-5" /></div>
              <div>
                <h2 className="font-semibold text-slate-950">Gợi ý AI</h2>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  Dùng {strongest.name.toLowerCase()} làm thông điệp marketing, đồng thời ưu tiên xử lý các cụm phàn nàn liên quan đến {weakest.name.toLowerCase()} trong tuần này.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function RecurringIssuesHome() {
  const [issues, setIssues] = useState<NormalizedIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usingFallback, setUsingFallback] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [issueStatus, setIssueStatus] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;

    const mapStatusToLabel = (status: string, severity: string) => {
      if (status === 'resolved') return 'Đã duyệt';
      if (status === 'in_progress') return 'Đang xử lý';
      if (status === 'ignored') return 'Từ chối';
      return severity === 'Cao' ? 'Chờ duyệt' : 'Theo dõi';
    };

    const applyIssues = (mapped: NormalizedIssue[], fallback: boolean) => {
      if (!active) return;
      setIssues(mapped);
      setUsingFallback(fallback);
      setIssueStatus(
        Object.fromEntries(mapped.map((issue) => [issue.id, mapStatusToLabel(issue.status, issue.severity)])),
      );
      setSelectedId((prev) => prev ?? mapped[0]?.id ?? null);
    };

    fetch('/api/dashboard/issues')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        return (await response.json()) as IssueView[];
      })
      .then((data) => {
        applyIssues(data.map(mapIssueView), false);
        setError(null);
      })
      .catch(() => {
        applyIssues(fallbackRecurringIssues, true);
        setError('Không tải được dữ liệu trực tiếp, đang hiển thị dữ liệu mẫu.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const selected = issues.find((item) => item.id === selectedId) ?? null;
  const sorted = useMemo(() => [...issues].sort((a, b) => issueQueueScore(b) - issueQueueScore(a)), [issues]);
  const totalFrequency = issues.reduce((sum, item) => sum + item.frequency, 0);
  const maxImpact = issues.length > 0 ? Math.max(...issues.map((item) => item.impact)) : 0;

  const approveIssue = (id: string) => {
    setIssueStatus((current) => ({ ...current, [id]: 'Đã duyệt' }));

    fetch('/api/dashboard/issues', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: [id], status: 'resolved' }),
    }).catch((err) => console.error('Failed to save issue status update:', err));
  };

  const approveHighRisk = () => {
    const targetIssues = sorted.slice(0, 2);
    const ids = targetIssues.map((issue) => issue.id);

    setIssueStatus((current) => ({
      ...current,
      ...Object.fromEntries(ids.map((id) => [id, 'Đã duyệt'])),
    }));

    fetch('/api/dashboard/issues', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids, status: 'resolved' }),
    }).catch((err) => console.error('Failed to save batch issue status update:', err));
  };

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Vấn đề lặp lại"
        title="Không gian phân tích vấn đề"
        description="Gom nhóm đánh giá tương tự, đo tần suất, tác động và mở hành động xử lý theo từng cụm vấn đề."
        action={
          <Link href="/priorities" className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800">
            <ClipboardList className="h-4 w-4" />
            Mở bảng hành động
          </Link>
        }
      />

      {loading && (
        <KineticDotsLoader
          className="rounded-lg border border-blue-200 bg-blue-50/50 shadow-sm"
          minHeight={180}
          message="Đang tải cụm vấn đề..."
          delayedMessage="Đang gom bằng chứng review và mức độ lặp lại."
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
        <StatCard label="Cụm vấn đề" value={String(issues.length)} note="Đang theo dõi" icon={<MessageSquareText className="h-5 w-5" />} />
        <StatCard label="Tổng lượt nhắc" value={String(totalFrequency)} note="Trong tập đánh giá gần nhất" icon={<TrendingUp className="h-5 w-5" />} />
        <StatCard label="Tác động cao nhất" value={`${maxImpact}/10`} note="Ảnh hưởng trực tiếp đến điểm đánh giá" icon={<AlertTriangle className="h-5 w-5" />} tone="risk" />
        <StatCard label="Đang chọn" value={selected?.id ?? '—'} note={selected?.aspect ?? 'Chưa chọn cụm'} icon={<Target className="h-5 w-5" />} tone="good" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(420px,1.1fr)]">
        <div className="space-y-6">
          <Card>
            <SectionHeader title="Tần suất vấn đề" description="Chọn một cụm để xem đánh giá liên quan và hướng xử lý." />
            <BarChart
              data={issues.map((item) => ({ label: item.title, value: item.frequency, color: item.severity === 'Cao' ? '#DC2626' : '#F59E0B' }))}
              activeLabel={selected?.title}
              onSelect={(label) => setSelectedId(issues.find((item) => item.title === label)?.id ?? selectedId)}
            />
          </Card>

          <Card>
            <SectionHeader
              title="Hàng đợi cụm vấn đề"
              description="Sắp xếp theo tần suất, tác động, mức độ và độ chắc chắn để duyệt cụm cần xử lý trước."
              action={
                <button type="button" onClick={approveHighRisk} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                  Duyệt 2 cụm đầu
                </button>
              }
            />
            <div className="space-y-3">
              {sorted.map((issue) => (
                <button
                  key={issue.id}
                  type="button"
                  onClick={() => setSelectedId(issue.id)}
                  className={cx(
                    'w-full rounded-lg border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-sm',
                    selected?.id === issue.id ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200 bg-white',
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-500">{issue.id} · {issue.aspect}</p>
                      <h3 className="mt-1 font-semibold text-slate-950">{issue.title}</h3>
                    </div>
                    <IssueBadge issue={issue} status={issueStatus[issue.id]} />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg bg-slate-50 p-3"><span className="block text-xs font-semibold text-slate-500">Tần suất</span><b>{issue.frequency}</b></div>
                    <div className="rounded-lg bg-slate-50 p-3"><span className="block text-xs font-semibold text-slate-500">Tác động</span><b>{issue.impact}/10</b></div>
                  </div>
                </button>
              ))}
              {!loading && sorted.length === 0 && (
                <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
                  Chưa có cụm vấn đề nào.
                </p>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          {selected ? (
            <>
              <Card className="xl:sticky xl:top-24">
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">{selected.id} · {selected.aspect}</p>
                    <h2 className="mt-1 text-xl font-bold text-slate-950">{selected.title}</h2>
                  </div>
                  <IssueBadge issue={selected} status={issueStatus[selected.id]} />
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs font-semibold text-slate-500">Số lần xuất hiện</p>
                    <p className="mt-1 text-2xl font-bold text-slate-950">{selected.frequency}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs font-semibold text-slate-500">Tác động</p>
                    <p className="mt-1 text-2xl font-bold text-slate-950">{selected.impact}/10</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs font-semibold text-slate-500">Đánh giá liên quan</p>
                    <p className="mt-1 text-2xl font-bold text-slate-950">{selected.reviews.length}</p>
                  </div>
                </div>
                <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-start gap-3">
                    <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                    <p className="text-sm leading-6 text-emerald-900">
                      AI đề xuất mở hành động ưu tiên cho cụm “{selected.title}”, giao cho bộ phận phụ trách {selected.aspect.toLowerCase()} và theo dõi impact trong 7 ngày.
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap justify-end gap-2">
                  <button type="button" onClick={() => approveIssue(selected.id)} className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100">
                    Duyệt cụm vấn đề
                  </button>
                  <Link href={`/priorities?issueId=${selected.id}`} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
                    <Target className="h-4 w-4" />
                    Tạo hành động
                  </Link>
                  <Link href="/reviews" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    <ArrowRight className="h-4 w-4" />
                    Xem đánh giá gốc
                  </Link>
                </div>
              </Card>

              <Card>
                <SectionHeader title="Đánh giá liên quan" description="Các đánh giá đại diện cho cụm vấn đề đang chọn." />
                <RelatedReviewList items={selected.evidenceReviews} />
              </Card>
            </>
          ) : (
            <Card>
              <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
                {loading ? 'Đang tải cụm vấn đề…' : 'Không có cụm vấn đề để hiển thị.'}
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
