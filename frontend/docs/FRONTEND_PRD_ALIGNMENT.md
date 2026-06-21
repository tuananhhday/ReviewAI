# Frontend PRD Alignment

This document keeps the frontend aligned with the AI20K-193 ReviewAI product
schema instead of letting old demo-only data become the product contract.

Last updated: 2026-06-14.

## Current State

The frontend is now backend-connected for the core MVP flow:

- Normalized schema exists in `frontend/src/types/schema.ts`.
- Backend adapter layer exists in `frontend/src/services/backend-adapters.ts`.
- Next.js API routes expose `x-data-source: backend|mock`.
- Read routes use backend first and deterministic mock fallback when backend is offline.
- `/reviews/import` uploads real JSON/CSV content through `POST /api/reviews/import`.
- Import rows are normalized with `hotelId` and backend numeric `platformId`.
- Import route is backend-first with mock fallback for offline/unconfigured backend; validation/error distinction still needs hardening before production.
- `/api/chat` proxies AI assistant questions to backend hotel chat first.
- Smoke test script verifies backend direct calls, frontend proxy routes, page rendering, and source consistency.
- Type-check and ESLint have passed locally. Full build can be blocked by Windows `.next` file locks; use smoke test for runtime backend/frontend verification.

## Related Documents

- `frontend/docs/API_CONTRACT.md`: endpoint, request, response, env, and smoke-test contract.
- `frontend/docs/CLEANUP_BACKLOG.md`: remaining legacy/demo cleanup.
- `frontend/src/types/schema.ts`: normalized entity and enum definitions expected by the frontend.
- `frontend/scripts/test-backend-connection.mjs`: end-to-end local smoke test.

## Core MVP

Frontend prioritizes these screens and flows:

1. One configured demo hotel.
2. Import reviews from JSON/CSV.
3. Normalize ratings by source platform.
4. Extract aspects from reviews.
5. Store sentiment per aspect.
6. Cluster repeated issues from many reviews.
7. Create recommendations/actions with evidence.
8. Show dashboard overview and trend metrics.
9. Answer hotel-data questions in AI Assistant.

## Data Contract

Canonical flow:

```text
import_batches
-> review_records
-> review_translations
-> review_aspects
-> sentiment_results
-> issue_clusters
-> review_issue_mappings
-> insights
-> recommendations
-> trend_metrics
```

Do not build new UI or backend logic around flat demo fields such as
`review.aspect`, `review.sentiment`, or `review.issue` for AI analysis.
Those fields are compatibility view data only.

## Core Screens

| Route | Role | Current state | Backend note |
| --- | --- | --- | --- |
| `/dashboard` | Rating, review, issue, and action overview | Reads live backend dashboard through `/api/dashboard`; mock fallback remains | Backend source is `GET /api/dashboard/hotels/:hotelId` |
| `/reviews` | Imported review queue/list | Reads live backend review records through `/api/reviews`; mock fallback remains | Needs richer aspect/sentiment detail for full production UI |
| `/reviews/import` | JSON/CSV import | Real file/demo content upload; preview first 5 rows; backend import + optional pipeline | Harden validation failures so they do not degrade to mock success before production |
| `/ai-analysis` | AI job and model-run tracking | Reads backend AI ops/pipeline data first | Realtime polling can be added later |
| `/recurring-issues` | Issue clusters | Reads backend issue clusters and evidence first | Evidence shape comes from `/api/issues/:id/evidence` |
| `/priorities` | Recommendation/action board | Reads backend recommendations first | Status updates remain future work |
| `/trends` | Trend metrics | Reads backend trend metrics/dashboard trends first | Keep fallback for empty backend |
| `/ai-assistant` | Hotel-data chat workspace | Proxies to backend chat first; localStorage conversation history, quick prompts, Stop aborts request, right context panel shows confidence/topics/evidence/actions | Backend-persisted history and streaming are future work |
| `/reports` | Management reports | Still demo/report-export heavy | Backend report snapshot exists but PDF export remains frontend/mock |

## Scope That Can Stay Demo For Now

- Competitor benchmark UI polish.
- Alerts production workflow.
- Advanced reports and PDF export backend.
- Real OTA/social connectors.
- Auto-send review replies.

## Definition Of Done For Backend Handoff

- Backend routes match `frontend/docs/API_CONTRACT.md`.
- Frontend `.env.local` has backend URL, demo hotel id, and admin credentials.
- `EXPECT_SOURCE=backend npm run smoke` passes with zero failures.
- Import test confirms `x-data-source=backend`, `importedCount > 0`, and `failedCount = 0` for valid input.
- Mock fallback remains acceptable for offline demos; before production, write failures must be separated from offline fallback.
