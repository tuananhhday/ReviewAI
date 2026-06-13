# Frontend PRD Alignment

Muc tieu cua tai lieu nay la giu frontend bam dung thiet ke AI20K-193 trong cac file PRD/schema nhom gui, thay vi chi dung demo data phang cho UI.

## Trang Thai Hien Tai

Frontend da duoc canh theo cau truc loi cua nhom o muc handoff backend:

- Co normalized schema trong `frontend/src/types/schema.ts`.
- Co mock data co quan he ID giua review, aspect, sentiment, issue, insight va recommendation.
- Co route import review tai `/reviews/import`.
- Co mock API layer cho analysis, issues, trends, recommendations va import review.
- Cac man hinh core da bat dau doc normalized data thay vi chi doc mock phang.
- Build, lint va typecheck da pass sau dot canh chinh.

## Tai Lieu Lien Quan

- `frontend/docs/API_CONTRACT.md`: contract endpoint/response de backend implement.
- `frontend/docs/CLEANUP_BACKLOG.md`: danh sach file legacy/demo can don sau.
- `frontend/src/types/schema.ts`: entity va enum frontend dang ky vong.

## Core MVP

Frontend uu tien cac man hinh va luong sau:

1. Mot khach san demo.
2. Import review tu CSV/JSON.
3. Chuan hoa rating theo tung nen tang.
4. Tach aspect trong tung review.
5. Luu sentiment theo tung aspect.
6. Gom issue cluster tu nhieu review.
7. Tao recommendation/action co evidence.
8. Dashboard tong quan va trend metrics.

## Data Contract Can Bam

Luong du lieu chuan:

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

Khong nen de UI hoac backend moi dua vao cac field phang nhu `review.aspect`, `review.sentiment`, `review.issue` neu man hinh dang noi ve phan tich AI. Cac field do chi la compatibility view cho demo.

## Man Hinh Core

| Route | Vai tro | Trang thai hien tai | Ghi chu backend |
| --- | --- | --- | --- |
| `/dashboard` | Tong quan rating, sentiment, issue, action | Da doc issue/action/trend tu normalized mock data | Backend can cap aggregate tu normalized tables |
| `/reviews` | Kho review da import | Da hien processing status va aspect chips | Can API review records + aspect/sentiment detail |
| `/reviews/import` | Import CSV/JSON | Da co wizard mock theo import batch | Can POST import that va queue analysis job |
| `/ai-analysis` | Theo doi AI job va model run | Da hien job, model run, prompt version | Can job status realtime hoac polling |
| `/recurring-issues` | Issue clusters | Da map tu `issue_clusters` va evidence | Can issue clusters + review evidence |
| `/priorities` | Recommendations/action board | Da map tu `recommendationRecords` | Can recommendation priority score va status update |
| `/reports` | Bao cao quan tri | Da dung recommendation/import count normalized | Van con tinh chat demo/report export mock |

## Scope Mo Rong

Nhung phan sau co the giu trong demo, nhung khong nen uu tien truoc core MVP:

- Competitor benchmark.
- Alerts nang cao.
- Reports nang cao.
- AI Assistant.
- Auto reply review that.
- Crawl realtime/social listening.

## File Legacy Can De Y

Da danh dau bang `TODO(contract-cleanup)` o cac noi con data/view legacy. Backend khong nen lay cac file nay lam contract:

- `frontend/src/lib/demo-data.ts` cac export phang nhu `reviews`, `aspects`, `recurringIssues`, `priorities`.
- `frontend/src/components/demo/DemoViews.tsx`.
- Cac service/type cu cho dashboard, reviews va alerts view model.

Chi tiet xem `frontend/docs/CLEANUP_BACKLOG.md`.

## Definition of Done Cho Backend Handoff

- Backend implement endpoint shape trong `frontend/docs/API_CONTRACT.md`.
- Enum va field name match `frontend/src/types/schema.ts`.
- Frontend co the thay mock service bang real fetch ma khong doi component core.
- Legacy compatibility data duoc giu tam thoi, khong dung lam schema/database contract.
