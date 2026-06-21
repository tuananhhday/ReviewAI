# Frontend Cleanup Backlog

Status: backend integration is now active for the core review intelligence
flows. Keep mock/demo data as fallback and UI compatibility until all app pages
are migrated to normalized backend entities.

Search tag in code: `TODO(contract-cleanup)`.

Last updated: 2026-06-14.

## Completed Integration Work

- `GET /api/reviews` calls backend review records first.
- `GET /api/dashboard` calls backend hotel dashboard first.
- `GET /api/dashboard/issues` calls backend issues and evidence first.
- `GET /api/dashboard/trends` calls backend trend metrics/dashboard trends first.
- `GET /api/recommendations` calls backend recommendations first.
- `GET /api/analysis` and `POST /api/analysis/run` call backend AI ops/pipeline first.
- `GET /api/reviews/import` calls backend import batches first.
- `POST /api/reviews/import` uploads real JSON/CSV content and can run the backend pipeline, with mock fallback when backend is unavailable/unconfigured.
- `POST /api/chat` proxies to backend hotel chat first.
- `/ai-assistant` uses a frontend chat workspace with localStorage conversation history, context panel, evidence display, and backend/mock source labels.
- Frontend API routes expose `x-data-source: backend|mock`.
- `frontend/scripts/test-backend-connection.mjs` verifies backend direct calls, proxy routes, page rendering, and source consistency.

## Do Not Use As Backend Contract

These files still contain legacy/demo compatibility data or view models:

- `frontend/src/lib/demo-data.ts`
  - `ReviewDemo`
  - `reviews`
  - `aspects`
  - `recurringIssues`
  - `priorities`
  - `platformSummary`
  - `sentimentSummary`
- `frontend/src/components/demo/DemoViews.tsx`
- `frontend/src/types/dashboard.ts`
- `frontend/src/types/reviews.ts`
- `frontend/src/types/alerts.ts`
- `frontend/src/lib/mock-data.ts`
- `frontend/src/lib/mock-data-extra.ts`

These services are backend-connected but still map into legacy page view models:

- `frontend/src/services/dashboard.ts`
- `frontend/src/services/reviews.ts`
- `frontend/src/services/alerts.ts`

## Remaining Cleanup Phases

### Phase 1: Contract Tests And Adapter Hardening

- Add automated contract tests for frontend API response shapes.
- Add import-specific smoke assertions:
  - `x-data-source=backend`
  - `importedCount > 0`
  - review count increases after import
  - backend validation errors do not become mock success
- Harden `createReviewImport()` error handling so backend validation/non-2xx responses are surfaced separately from offline/unconfigured fallback.
- Keep `frontend/src/services/backend-adapters.ts` as the single mapping layer for backend field-name drift.

### Phase 2: Remove Flat Review Compatibility

- Stop active screens from reading `review.aspect`, `review.sentiment`, and `review.issue`.
- Read AI data from:
  - `reviewRecords`
  - `reviewAspects`
  - `sentimentResults`
  - `issueClusters`
  - `reviewIssueMappings`
- Replace summary helpers that derive sentiment/platform charts from flat reviews with normalized aggregate APIs.

### Phase 3: Delete Legacy Demo Views

- Remove `DemoViews.tsx` after all routes use dedicated workspace components.
- Remove `LegacyDashboardDemo` export from `DashboardHome.tsx`.
- Delete flat `recurringIssues` and `priorities` only after `/recurring-issues`, `/priorities`, and `/reports` no longer need compatibility data.

### Phase 4: Tighten API Surface

- Decide whether `GET /api/dashboard` and `GET /api/reviews` stay as production view-model aggregate routes or are replaced by fully normalized page queries.
- Replace or backend-connect `GET /api/alerts`.
- Persist AI assistant conversation history in backend storage when product requirements move beyond local browser history.
- Keep only normalized endpoints or documented aggregate endpoints.

## Current Safe State

The core local flow is backend-connected and smoke-tested:

```text
backend seed data
-> /reviews/import
-> /api/reviews/import
-> backend upload + pipeline
-> /reviews
-> /recurring-issues
-> /priorities
-> /dashboard
-> /ai-assistant
```

Use this verification command after starting backend on `3005` and frontend on
`3000`:

```powershell
cd frontend
$env:EXPECT_SOURCE="backend"
npm.cmd run smoke
```
