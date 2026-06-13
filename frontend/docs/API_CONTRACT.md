# Frontend API Contract

Status: frontend handoff contract for backend implementation. Backend should use the four product/schema files as source of truth, then match the JSON shapes below so the current frontend can swap mock services for real APIs with minimal changes.

## Contract Rules

- JSON fields use `camelCase`.
- IDs are stable strings, for example `HOTEL-001`, `RV-1001`, `IC-room-noise`.
- Dates and datetimes should be ISO strings.
- Scores such as `impactScore`, `urgencyScore`, `recencyScore`, `ratingImpactScore` use 0-10 unless the schema states otherwise.
- `confidence` uses 0-1.
- Core entity definitions live in `frontend/src/types/schema.ts`.
- Legacy view models in `dashboard.ts`, `reviews.ts`, `alerts.ts`, `DemoViews.tsx`, and flat demo fields are not backend contract.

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

## Entities

Frontend expects these normalized entities:

- `Organization`
- `Hotel`
- `ReviewPlatform`
- `HotelPlatformAccount`
- `ImportBatch`
- `ReviewRecord`
- `ReviewTranslation`
- `Aspect`
- `ReviewAspect`
- `PromptVersion`
- `AnalysisJob`
- `ModelRun`
- `SentimentResult`
- `IssueCluster`
- `ReviewIssueMapping`
- `Insight`
- `Recommendation`
- `TrendMetric`

## Endpoints

### GET `/api/reviews/import`

Returns all import batches for the current hotel/account scope.

```ts
ImportBatch[]
```

### POST `/api/reviews/import`

Creates an import batch and queues the next AI analysis job.

Suggested request:

```ts
{
  hotelId: string;
  platformId: PlatformCode;
  sourceType: 'csv' | 'json' | 'api';
  fileName?: string;
}
```

Response:

```ts
{
  batch: ImportBatch;
  nextAnalysisJob: AnalysisJob;
}
```

### GET `/api/analysis`

Returns the current analysis overview.

```ts
{
  jobs: AnalysisJob[];
  modelRuns: ModelRun[];
  promptVersions: PromptVersion[];
}
```

### POST `/api/analysis/run`

Starts or retries an analysis job.

Suggested request:

```ts
{
  hotelId: string;
  importBatchId?: string;
  jobType: 'import_analysis' | 'backfill' | 'reanalysis';
}
```

Current frontend mock response:

```ts
{
  job: AnalysisJob;
  modelRuns: ModelRun[];
}
```

### GET `/api/analysis/status/[jobId]`

Returns one job and its model runs.

```ts
{
  job: AnalysisJob;
  modelRuns: ModelRun[];
}
```

### GET `/api/dashboard/issues`

Returns issue clusters with aspect and review evidence.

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

Returns normalized trend metrics.

```ts
TrendMetric[]
```

### GET `/api/recommendations`

Returns recommendations with linked issue and insight context.

```ts
Array<{
  recommendation: Recommendation;
  issue?: IssueCluster;
  insight?: Insight;
}>
```

## Legacy View Endpoints

These endpoints still exist for old UI/demo screens, but backend should not design the database or main API around them:

- `GET /api/dashboard`
- `GET /api/reviews`
- `GET /api/alerts`

They return view-model data from old mock files. Replace them after backend exposes normalized dashboard/review/alert aggregate APIs.

## Backend Handoff Checklist

- Implement normalized entities first, especially review import, aspect extraction, sentiment, issue cluster, and recommendation tables.
- Return the endpoint shapes in this document before optimizing dashboard aggregates.
- Keep legacy endpoints working only as compatibility shims if needed.
- Confirm enum values match `frontend/src/types/schema.ts`.
- If backend changes a field name, update `schema.ts`, mock data, services, and this document in the same PR.
