# Frontend API Contract

Status: backend integration is implemented through Next.js API proxy routes.
The frontend calls `/api/*`; each proxy route calls the NestJS backend when
`BACKEND_API_URL` and `BACKEND_DEMO_HOTEL_ID` are configured, then returns
`x-data-source: backend`. Routes may degrade to deterministic mock data with
`x-data-source: mock` when the backend is offline/unconfigured. Import validation
errors should be hardened to remain explicit backend errors; track this in
`CLEANUP_BACKLOG.md` before production use.

Last verified locally: 2026-06-19.

## Contract Rules

- JSON fields use `camelCase`.
- IDs are stable strings. The NestJS backend uses bigint IDs serialized as strings.
- Dates and datetimes should be ISO strings or `YYYY-MM-DD` dates where the backend endpoint already returns dates.
- Scores such as `impactScore`, `urgencyScore`, `recencyScore`, and `ratingImpactScore` use 0-10 unless the schema states otherwise.
- `confidence` uses 0-1 in normalized entities; chat UI confidence is displayed as a percent-like number.
- Core entity definitions live in `frontend/src/types/schema.ts`.
- Legacy flat fields in `frontend/src/lib/demo-data.ts` are compatibility data, not database contract.
- API routes should expose `x-data-source: backend|mock` via `jsonWithSource`.

## Required Frontend Env

Create `frontend/.env.local` for local backend integration:

```env
BACKEND_API_URL=http://localhost:3005
BACKEND_API_TIMEOUT_MS=2500
BACKEND_PIPELINE_TIMEOUT_MS=180000
BACKEND_DEMO_HOTEL_ID=1
BACKEND_ADMIN_EMAIL=admin@ai20k.com
BACKEND_ADMIN_PASSWORD=123456
# Optional, used when platform names cannot be resolved from GET /api/platforms.
BACKEND_DEMO_PLATFORM_ID=1
```

The backend must run at `http://localhost:3005/api` and accept JWT login at
`POST /api/auth/login`.

Protected app routes are guarded by `frontend/src/proxy.ts` using the
`reviewai-auth-token` cookie. Public marketing routes include `/`, `/danh-cho-ai`,
`/tich-hop`, and `/demo`.

## Core Data Flow

```text
ImportBatch
-> ReviewRecord
-> ReviewTranslation
-> ReviewAspect
-> SentimentResult
-> IssueCluster
-> ReviewIssueMapping
-> Insight
-> Recommendation
-> TrendMetric
```

## Frontend Proxy Routes

| Frontend route | Backend route(s) | Source behavior |
| --- | --- | --- |
| `GET /api/reviews` | `GET /api/reviews/hotel/:hotelId` | Backend first, mock fallback |
| `GET /api/dashboard` | `GET /api/dashboard/hotels/:hotelId` | Backend first, mock fallback |
| `GET /api/dashboard/issues` | `GET /api/issues/hotels/:hotelId`, `GET /api/issues/:id/evidence` | Backend first, mock fallback |
| `GET /api/dashboard/trends` | `GET /api/trend-metrics/hotels/:hotelId`, fallback to `GET /api/dashboard/hotels/:hotelId/trends` | Backend first, mock fallback |
| `GET /api/recommendations` | `GET /api/recommendations/hotels/:hotelId` | Backend first, mock fallback |
| `GET /api/analysis` | `GET /api/ai-ops/hotels/:hotelId/jobs`, model runs, prompt versions | Backend first, mock fallback |
| `POST /api/analysis/run` | `POST /api/pipeline/hotels/:hotelId/run` | Backend first, mock fallback if backend unavailable |
| `GET /api/analysis/status/[jobId]` | Same data as analysis overview, filtered by job id | Backend first, mock fallback |
| `GET /api/reviews/import` | `GET /api/import-batches/hotels/:hotelId` | Backend first, mock fallback |
| `POST /api/reviews/import` | `POST /api/uploads/reviews/json-body` or `POST /api/uploads/reviews/csv-file`, optional `POST /api/pipeline/hotels/:hotelId/run` | Backend first; mock fallback when backend is unavailable/unconfigured; validation/error hardening remains tracked in cleanup backlog |
| `POST /api/chat` | `POST /api/chat/hotels/:hotelId/ask` | Backend first, mock fallback |
| `GET /api/alerts` | Local compatibility service | Mock compatibility route |

## Import Contract

### GET `/api/reviews/import`

Returns import batches for the configured hotel.

```ts
ImportBatch[]
```

### POST `/api/reviews/import`

The UI sends raw file content to the frontend proxy. The service normalizes each
row by injecting `hotelId`, resolving platform names/codes to backend numeric
`platformId`, and preserving source payload metadata.

Request:

```ts
{
  format: 'json' | 'csv';
  content: string;
  runPipeline?: boolean; // default true
}
```

JSON content may be a single review object or an array. CSV content must include
a header row; common fields such as `rating`, `text`, `content`, `platform`, and
`platformCode` are mapped into backend upload fields when present.

Backend upload body after normalization:

```ts
Array<{
  hotelId: string;
  platformId: string;
  externalReviewId?: string;
  authorName?: string;
  originalRating?: string | number;
  normalizedRating?: string | number;
  reviewText: string;
  language?: string;
  reviewDate?: string;
  processingStatus?: string;
  rawPayload?: Record<string, unknown>;
}>
```

Response:

```ts
{
  import: {
    importBatchId: string | null;
    totalRows: number;
    importedCount: number;
    failedCount: number;
    failed?: Array<{ index: number; reason: string }>;
    imported?: unknown[];
  };
  pipeline: PipelineRunResult | null;
}
```

When `runPipeline` is true and the backend pipeline succeeds, `pipeline` is a
normalized summary mapped from `POST /api/pipeline/hotels/:hotelId/run`:

```ts
{
  hotelId: string;
  status: 'completed' | 'completed_with_errors' | 'failed' | 'running' | 'skipped' | 'unknown';
  analysisMode: 'fastapi-ai-service' | 'rule-based-fallback' | 'unknown';
  analysisJobId?: string;
  startedAt?: string;
  finishedAt?: string;
  durationMs?: number;
  steps: Array<{
    id: string;
    label: string;
    status: PipelineRunResult['status'];
    total?: number;
    processed?: number;
    created?: number;
    generated?: number;
    failed?: number;
    error?: string;
    detail?: string;
  }>;
}
```

Current error behavior:

- Missing/invalid frontend payload should return `400` from the proxy.
- Backend offline/unconfigured may return deterministic mock data with `x-data-source: mock`.
- Before production, distinguish backend validation errors from connectivity failures so validation failures do not become mock success responses.

## Analysis Contract

### GET `/api/analysis`

```ts
{
  jobs: AnalysisJob[];
  modelRuns: ModelRun[];
  promptVersions: PromptVersion[];
}
```

### POST `/api/analysis/run`

```ts
{
  job: AnalysisJob;
  modelRuns: ModelRun[];
  pipeline: PipelineRunResult | null;
}
```

The proxy calls `POST /api/pipeline/hotels/:hotelId/run`. The backend pipeline
now attempts FastAPI AI first (`/api/v1/ai/analyze-review-batch`) and falls back
to rule-based analysis if the AI service is unavailable. The returned pipeline
summary exposes translation, review analysis, issue clustering, insights,
recommendations, trend metrics, embedding generation, competitor comparison, and
dashboard report steps.

### GET `/api/analysis/status/[jobId]`

```ts
{
  job: AnalysisJob;
  modelRuns: ModelRun[];
}
```

## Dashboard And Review Contracts

### GET `/api/dashboard`

Returns the legacy dashboard view model used by the current dashboard UI, mapped
from backend hotel dashboard data when available.

```ts
DashboardData
```

### GET `/api/reviews`

Returns the current reviews page view model, mapped from backend review records.

```ts
ReviewsData
```

### GET `/api/dashboard/issues`

```ts
Array<{
  issue: IssueCluster;
  aspect?: Aspect;
  evidence: Array<{
    mapping: ReviewIssueMapping;
    review?: ReviewRecord;
  }>;
}>
```

### GET `/api/dashboard/trends`

```ts
TrendMetric[]
```

### GET `/api/recommendations`

```ts
Array<{
  recommendation: Recommendation;
  issue?: IssueCluster;
  insight?: Insight;
}>
```

## Chat Contract

### POST `/api/chat`

Request:

```ts
{
  question: string;
}
```

Backend route:

```http
POST /api/chat/hotels/:hotelId/ask
```

Backend response is mapped from `{ answer, context }` into:

```ts
{
  text: string;
  topics?: string[];
  confidence?: number;
  evidence?: string[];
  evidenceReviews?: Array<{
    id: string;
    score: number;
    rating: number | null;
    title?: string | null;
    text: string;
  }>;
  links?: Array<{ label: string; route: string }>;
}
```

Backend `context` also includes **`relevantReviews`** — top review matches from
**pgvector semantic search** (MiniLM 384d, cosine KNN). The frontend maps those
items into chat evidence lines and `evidenceReviews`:

```ts
context: {
  totalReviews: number;
  analyzedReviews: number;
  averageRating: string;
  topIssues: IssueCluster[];
  recommendations: Recommendation[];
  negativeReviews: Array<{ id; rating; title; text }>;
  relevantReviews: Array<{
    id: string;
    score: number;      // cosine similarity 0–1
    rating: number | null;
    title: string | null;
    text: string;       // truncated review excerpt
  }>;
  monthlyComparison?: ...;
}
```

`relevantReviews` requires:

1. PostgreSQL **pgvector** with embeddings in `review_embeddings.embedding vector(384)`.
2. FastAPI AI service running on **`http://localhost:5000`** (NestJS `AI_SERVICE_URL`).
3. Pipeline or `POST /api/review-embeddings/hotels/:hotelId/generate` executed before chat.

If embedding service is unavailable, chat still returns `answer` (rule-based intent) but `relevantReviews` may be empty.

The UI uses `AbortController`; the Stop button aborts the in-flight request.

## Smoke Test Contract

Run with backend and frontend servers active:

```powershell
cd frontend
$env:EXPECT_SOURCE="backend"
npm.cmd run smoke
```

Expected local result with seeded demo data:

```text
... passed, 0 warning, 0 failed
```

The smoke script checks:

- Backend direct login and `GET /api/organizations`.
- Frontend proxy routes and `x-data-source`.
- Rendered pages: `/`, `/demo`, `/dashboard`, `/reviews`, `/recurring-issues`,
  `/priorities`, `/trends`, `/reviews/import`, `/ai-assistant`.

## Backend Handoff Checklist

- Keep NestJS backend routes aligned with the proxy table above.
- Keep `frontend/src/services/backend-adapters.ts` in sync with backend field names.
- Preserve `x-data-source` on frontend API responses for smoke tests and debugging.
- If backend changes enum values or field names, update `schema.ts`, service adapters, mock fallback data, this document, and smoke assertions in the same PR.
