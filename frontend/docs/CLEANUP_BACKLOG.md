# Frontend Cleanup Backlog

Status: keep these items marked until backend APIs are implemented and frontend is switched from mock compatibility data to normalized API data.

Search tag in code: `TODO(contract-cleanup)`.

## Do Not Use As Backend Contract

These files contain legacy/demo compatibility data or view models:

- `frontend/src/lib/demo-data.ts`
  - `ReviewDemo`
  - `reviews`
  - `aspects`
  - `recurringIssues`
  - `priorities`
  - `platformSummary`
  - `sentimentSummary`
- `frontend/src/components/demo/DemoViews.tsx`
- `frontend/src/services/dashboard.ts`
- `frontend/src/services/reviews.ts`
- `frontend/src/services/alerts.ts`
- `frontend/src/types/dashboard.ts`
- `frontend/src/types/reviews.ts`
- `frontend/src/types/alerts.ts`
- `frontend/src/lib/mock-data.ts`
- `frontend/src/lib/mock-data-extra.ts`

## Cleanup Phases

### Phase 1: Backend Contract Is Ready

- Replace mock services with real fetch/client calls for:
  - `/api/reviews/import`
  - `/api/analysis`
  - `/api/dashboard/issues`
  - `/api/dashboard/trends`
  - `/api/recommendations`
- Keep old dashboard/reviews/alerts endpoints only if production UI still imports their types.

### Phase 2: Remove Flat Review Compatibility

- Stop active screens from reading `review.aspect`, `review.sentiment`, and `review.issue`.
- Read AI data from:
  - `reviewRecords`
  - `reviewAspects`
  - `sentimentResults`
  - `issueClusters`
  - `reviewIssueMappings`
- Replace summary helpers that use flat reviews with normalized aggregate APIs.

### Phase 3: Delete Legacy Demo Views

- Remove `DemoViews.tsx` after all routes use dedicated workspace components.
- Remove `LegacyDashboardDemo` export from `DashboardHome.tsx`.
- Delete `recurringIssues` and `priorities` once `/recurring-issues`, `/priorities`, and `/reports` no longer need compatibility data.

### Phase 4: Tighten API Surface

- Replace legacy endpoints:
  - `GET /api/dashboard`
  - `GET /api/reviews`
  - `GET /api/alerts`
- Keep only normalized endpoints or documented aggregate endpoints.
- Add contract tests for endpoint response shapes.

## Current Safe State

The frontend core flow is aligned enough for backend handoff:

```text
/reviews/import
-> /ai-analysis
-> /recurring-issues
-> /priorities
-> /dashboard
```

The remaining cleanup is mostly about removing old demo compatibility once real backend data exists.
