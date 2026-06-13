# Kế hoạch xây dựng Backend ReviewAI

> Mục tiêu: biến backend hiện tại từ skeleton FastAPI + LangGraph thành backend sản phẩm cho ReviewAI Tourism Intelligence Platform, đủ phục vụ frontend dashboard, queue vận hành, phản hồi review bằng AI, phân tích insight và Demo Day.
>
> Phạm vi: backend Python trong `src/`, test trong `tests/`, cấu hình deploy/Docker/CI liên quan. Frontend chỉ cần thay đổi tối thiểu khi nối API.
>
> Cập nhật: 2026-06-13

---

## 0. Frontend contract handoff

Backend dev must read these frontend handoff files before implementing API routes used by the Next.js frontend:

| File | Purpose |
|---|---|
| `frontend/docs/API_CONTRACT.md` | Endpoint request/response shapes expected by frontend |
| `frontend/docs/FRONTEND_PRD_ALIGNMENT.md` | Current frontend alignment state versus PRD/schema |
| `frontend/docs/CLEANUP_BACKLOG.md` | Legacy/demo frontend files that must not be used as backend contract |
| `frontend/src/types/schema.ts` | Frontend normalized entity and enum definitions |

Core backend implementation should match the normalized flow below:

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

Do not design the backend from legacy flat demo fields such as `review.aspect`, `review.sentiment`, `review.issue`, `recurringIssues`, or `priorities`. Those are marked in frontend code with `TODO(contract-cleanup)`.

> Trạng thái frontend (2026-06-13): các mock API route normalized đã tồn tại trong `frontend/src/app/api/` (`analysis`, `analysis/run`, `analysis/status/[jobId]`, `dashboard/issues`, `dashboard/trends`, `recommendations`, `reviews/import`) cùng service tương ứng (`analysis.ts`, `imports.ts`, `issues.ts`, `recommendations.ts`) và entity `frontend/src/types/schema.ts`. Backend chỉ cần khớp shape trong `frontend/docs/API_CONTRACT.md` để frontend swap mock sang real fetch.

---

## 1. Hiện trạng backend

Backend hiện có là nền template tốt nhưng còn mỏng:

| Khu vực | Hiện trạng | Khoảng trống |
|---|---|---|
| FastAPI app | `src/main.py`, CORS, `/health`, router `/api/v1` | Chưa có API domain cho dashboard/reviews/alerts/issues/actions |
| Schema | `ChatRequest`, `ChatResponse` | Chưa có schema ReviewAI: review, alert, issue, action, report, AI insight |
| LangGraph | `analyze -> respond` | Chưa có intent routing, retrieval, tool calling, response metadata |
| LLM service | Wrapper OpenAI qua LangChain | Chưa có prompt templates, JSON output parser, fallback/error handling |
| Database | `DATABASE_URL` đã có trong settings | Chưa có ORM/model/migration/repository |
| Tests | Health/chat/status cơ bản | Chưa có service tests, API integration tests, agent behavior tests |
| Deploy | Dockerfile/docker-compose có sẵn | Chưa hoàn thiện healthcheck, migration startup, production config |

Nguyên tắc triển khai: đi từ **data/API chắc** trước, sau đó mới nâng agent. Không xây LLM logic phụ thuộc mock rời rạc.

---

## 2. Mục tiêu sản phẩm backend

Backend cần phục vụ 6 nhóm năng lực chính:

1. **Review ingestion và quản lý review**
   - Nhận review từ mock seed, upload CSV, hoặc connector sau này.
   - Chuẩn hóa platform, rating, language, sentiment, aspect, status.
   - Cung cấp filter/search/pagination cho `/reviews`.

2. **AI analysis và evidence**
   - Phân tích sentiment/aspect/recurring issue.
   - Mỗi insight phải có `confidence`, `reason`, `evidence_reviews`.
   - Không trả insight kiểu "hộp đen".

3. **Queue + approval**
   - Queue review/alert/issue/action theo severity, SLA, confidence, status.
   - Cho phép approve, assign, mark resolved, bulk action.

4. **AI assistant**
   - Chat endpoint có metadata T-C-R: `topics`, `confidence`, `evidence`, `links`.
   - Có retry-friendly error response, không nuốt lỗi thành 500 chung chung.

5. **Draft -> approve -> send**
   - AI tạo draft phản hồi review.
   - User chỉnh sửa, preview, approve.
   - Gửi mock trước; connector thật sau.

6. **Reporting**
   - Tạo report summary theo khoảng thời gian.
   - Export metadata và report detail cho frontend.

---

## 3. Kiến trúc mục tiêu

```text
frontend/
  Next.js UI
      |
      | HTTP /api/v1
      v
src/main.py
  FastAPI app
      |
      v
src/api/
  routers: reviews, dashboard, alerts, issues, actions, reports, assistant
      |
      v
src/services/
  business services: review_service, insight_service, queue_service, reply_service
      |
      +--------------------+
      |                    |
      v                    v
src/db/                src/agents/
  ORM/repositories       LangGraph agent
      |                    |
      v                    v
SQLite/Postgres       LLM/tools/retrieval
```

### Layering rule

| Layer | Được làm | Không làm |
|---|---|---|
| `api/` | Validate request, gọi service, map response | Không chứa business logic dài |
| `services/` | Luồng nghiệp vụ, queue scoring, insight generation | Không phụ thuộc trực tiếp FastAPI request |
| `db/` | Session, ORM models, repositories | Không gọi LLM |
| `agents/` | LangGraph state/nodes/tools | Không query DB trực tiếp nếu đã có repository/service |
| `models/` | Pydantic schemas | Không chứa side effect |

---

## 4. Cấu trúc thư mục backend đề xuất

```text
src/
├── main.py
├── config.py
├── api/
│   ├── __init__.py
│   ├── router.py                 # gom tất cả routers
│   ├── dashboard.py
│   ├── reviews.py
│   ├── alerts.py
│   ├── issues.py
│   ├── actions.py
│   ├── reports.py
│   └── assistant.py
├── models/
│   ├── schemas.py                # shared schemas hiện tại
│   ├── dashboard.py
│   ├── reviews.py
│   ├── alerts.py
│   ├── issues.py
│   ├── actions.py
│   ├── reports.py
│   └── assistant.py
├── db/
│   ├── session.py
│   ├── base.py
│   ├── models.py                 # SQLAlchemy ORM
│   ├── repositories/
│   │   ├── reviews.py
│   │   ├── alerts.py
│   │   ├── issues.py
│   │   └── actions.py
│   └── seed.py
├── services/
│   ├── llm.py
│   ├── review_service.py
│   ├── dashboard_service.py
│   ├── insight_service.py
│   ├── queue_service.py
│   ├── reply_service.py
│   └── report_service.py
├── agents/
│   ├── graph.py
│   ├── state.py
│   ├── prompts.py
│   ├── nodes/
│   │   ├── classify_intent.py
│   │   ├── retrieve_context.py
│   │   ├── analyze_reviews.py
│   │   ├── draft_reply.py
│   │   └── respond.py
│   └── tools/
│       ├── review_search.py
│       ├── queue_lookup.py
│       └── report_lookup.py
└── utils/
    ├── time.py
    ├── errors.py
    └── pagination.py
```

---

## 5. API contract mục tiêu

Tất cả endpoint dùng prefix `/api/v1`.

### 5.1 Health và status

| Method | Path | Mục đích |
|---|---|---|
| `GET` | `/health` | App health |
| `GET` | `/api/v1/status` | Backend/agent readiness |

Response status nên có:

```json
{
  "status": "ready",
  "version": "1.0.0",
  "environment": "development",
  "database": "ok",
  "llm": "configured"
}
```

### 5.2 Dashboard

| Method | Path | Mục đích |
|---|---|---|
| `GET` | `/api/v1/dashboard/summary` | KPI tổng quan |
| `GET` | `/api/v1/dashboard/trends` | Rating/sentiment theo thời gian |
| `GET` | `/api/v1/dashboard/insights` | Insight AI có evidence |

`DashboardInsight` bắt buộc có:

```json
{
  "id": "ins-001",
  "title": "Phòng ồn đang kéo rating xuống",
  "summary": "Review 1-2 sao nhắc nhiều đến tiếng ồn...",
  "confidence": 0.78,
  "reason": "Cụm từ liên quan tiếng ồn xuất hiện trong nhóm rating thấp.",
  "evidence_reviews": ["RV-1003", "RV-1009"],
  "recommended_route": "/recurring-issues"
}
```

### 5.3 Reviews

| Method | Path | Mục đích |
|---|---|---|
| `GET` | `/api/v1/reviews` | List/filter/paginate |
| `GET` | `/api/v1/reviews/{review_id}` | Chi tiết review |
| `PATCH` | `/api/v1/reviews/{review_id}/status` | Cập nhật trạng thái xử lý |
| `POST` | `/api/v1/reviews/import` | Import CSV/mock batch sau này |

Query params:

```text
platform, sentiment, rating_min, language, status, q, page, page_size, sort
```

### 5.4 AI reply workflow

| Method | Path | Mục đích |
|---|---|---|
| `POST` | `/api/v1/reviews/{review_id}/reply-draft` | Tạo draft phản hồi |
| `PATCH` | `/api/v1/reply-drafts/{draft_id}` | Lưu bản chỉnh sửa |
| `POST` | `/api/v1/reply-drafts/{draft_id}/approve` | User duyệt draft |
| `POST` | `/api/v1/reply-drafts/{draft_id}/send` | Gửi mock/connector |

Rule:

- Không cho `send` nếu draft chưa `approved`.
- `send` giai đoạn đầu là mock, lưu `sent_at` và `send_status = "mock_sent"`.
- Lưu đủ audit trail: ai tạo, ai duyệt, ai gửi.

### 5.5 Alerts

| Method | Path | Mục đích |
|---|---|---|
| `GET` | `/api/v1/alerts` | Queue cảnh báo |
| `GET` | `/api/v1/alerts/{alert_id}` | Chi tiết |
| `PATCH` | `/api/v1/alerts/{alert_id}/status` | Mark read/resolved |
| `POST` | `/api/v1/alerts/{alert_id}/assign` | Giao việc |

Queue sort mặc định:

```text
unresolved first -> severity desc -> sla_due_at asc -> confidence asc
```

### 5.6 Recurring issues

| Method | Path | Mục đích |
|---|---|---|
| `GET` | `/api/v1/issues` | Queue cụm vấn đề |
| `GET` | `/api/v1/issues/{issue_id}` | Chi tiết + evidence |
| `POST` | `/api/v1/issues/{issue_id}/approve` | Duyệt cụm issue |
| `POST` | `/api/v1/issues/{issue_id}/create-action` | Tạo action từ issue |

### 5.7 Priority actions

| Method | Path | Mục đích |
|---|---|---|
| `GET` | `/api/v1/actions` | Action board |
| `POST` | `/api/v1/actions` | Tạo action |
| `PATCH` | `/api/v1/actions/{action_id}` | Cập nhật owner/status |
| `POST` | `/api/v1/actions/bulk-approve` | Duyệt nhiều action |

### 5.8 AI assistant

| Method | Path | Mục đích |
|---|---|---|
| `POST` | `/api/v1/assistant/chat` | Chat thường |
| `POST` | `/api/v1/assistant/chat/stream` | Streaming sau này |
| `POST` | `/api/v1/assistant/feedback` | User báo câu trả lời sai |

Response nên khớp T-C-R frontend:

```json
{
  "answer": "Tóm tắt...",
  "topics": ["Review tiêu cực", "Ưu tiên xử lý"],
  "confidence": 0.82,
  "evidence": [
    {
      "review_id": "RV-1009",
      "quote": "Đêm mất ngủ vì tiếng xe...",
      "route": "/reviews"
    }
  ],
  "links": [
    { "label": "Mở cảnh báo", "route": "/alerts" }
  ],
  "trace_id": "chat_..."
}
```

---

## 6. Data model đề xuất

### 6.1 Bảng chính

| Table | Vai trò |
|---|---|
| `reviews` | Review gốc từ Google/Booking/Agoda/TripAdvisor |
| `review_analysis` | Sentiment/aspect/language/confidence cho review |
| `recurring_issues` | Cụm vấn đề AI phát hiện |
| `issue_reviews` | Mapping issue -> review evidence |
| `alerts` | Cảnh báo vận hành |
| `priority_actions` | Hành động ưu tiên |
| `reply_drafts` | Draft phản hồi review |
| `assistant_messages` | Chat history + metadata |
| `ai_feedback` | User báo AI sai |
| `reports` | Report summary/export metadata |

### 6.2 Trường quan trọng

`reviews`

```text
id, platform, external_id, author, rating, language, content,
created_at, imported_at, status
```

`review_analysis`

```text
id, review_id, sentiment, aspect, issue_candidate,
confidence, model_name, analyzed_at, raw_json
```

`recurring_issues`

```text
id, title, aspect, severity, frequency, impact,
confidence, status, approved_by, approved_at, created_at
```

`alerts`

```text
id, title, message, severity, status, confidence,
sla_due_at, source_type, source_id, assigned_to, resolved_at
```

`priority_actions`

```text
id, title, owner, impact, urgency, confidence,
status, expected_result, source_type, source_id, due_at
```

`reply_drafts`

```text
id, review_id, draft_text, tone, language,
status, created_by, approved_by, sent_at, send_status
```

---

## 7. LangGraph agent mục tiêu

### 7.1 State schema

Mở rộng `AgentState`:

```python
class AgentState(TypedDict, total=False):
    query: str
    intent: str
    filters: dict
    retrieved_reviews: list[dict]
    retrieved_issues: list[dict]
    retrieved_actions: list[dict]
    analysis: dict
    answer: str
    topics: list[str]
    confidence: float
    evidence: list[dict]
    links: list[dict]
    error: str
    trace_id: str
```

### 7.2 Nodes

```text
START
  -> classify_intent
  -> retrieve_context
  -> route_by_intent
      -> analyze_reviews
      -> draft_reply
      -> summarize_dashboard
      -> lookup_queue
  -> compose_response
  -> validate_response
END
```

### 7.3 Intent taxonomy

| Intent | Ví dụ user hỏi | Service/tool |
|---|---|---|
| `dashboard_summary` | "Tóm tắt hôm nay" | dashboard_service |
| `negative_reviews` | "Review tiêu cực cần xử lý" | review_service |
| `recurring_issues` | "Top vấn đề lặp lại" | insight_service |
| `alerts` | "Cảnh báo khẩn cấp" | queue_service |
| `draft_reply` | "Soạn phản hồi cho review này" | reply_service |
| `competitor_trends` | "So với tháng trước?" | report_service |
| `unknown` | Không rõ | fallback response |

### 7.4 Guardrails

- LLM phải trả JSON theo schema, không parse text tự do nếu có thể.
- Nếu confidence thấp, response phải nói rõ "cần kiểm tra".
- Evidence quote chỉ lấy từ review có thật trong DB.
- Không tự động gửi phản hồi review; chỉ tạo draft.
- Không lộ API key, prompt nội bộ, stack trace.

---

## 8. Milestone triển khai

### Milestone 0 - Chuẩn hóa nền backend

Mục tiêu: backend chạy ổn, cấu trúc rõ, test hiện tại không vỡ.

Checklist:

- Tách `src/api/routes.py` thành `src/api/router.py` và các router domain.
- Chuẩn hóa response error model.
- Thêm `request_id`/`trace_id` middleware.
- Cập nhật `/api/v1/status` kiểm tra DB/LLM config.
- Giữ backward compatibility cho `POST /api/v1/chat`.

Definition of done:

- `pytest` pass.
- `/health`, `/api/v1/status`, `/api/v1/chat` vẫn hoạt động.
- Swagger hiển thị router rõ ràng.

### Milestone 1 - Data layer + seed data

Mục tiêu: có DB thật cho dữ liệu demo.

Checklist:

- Bật SQLAlchemy + Alembic trong `requirements.txt`.
- Tạo `src/db/session.py`, `src/db/models.py`.
- Tạo migration đầu tiên.
- Tạo seed data từ `frontend/src/lib/demo-data.ts` chuyển sang Python fixture/JSON.
- Repository cho reviews/alerts/issues/actions.

Definition of done:

- `python -m src.db.seed` tạo DB local.
- API có thể đọc dữ liệu từ DB, không hardcode trong route.
- Tests dùng SQLite test database tách biệt.

### Milestone 2 - Review API + Dashboard API

Mục tiêu: frontend có thể thay mock bằng backend cho dashboard/reviews.

Checklist:

- `GET /api/v1/reviews` với filter/search/pagination.
- `GET /api/v1/reviews/{id}`.
- `PATCH /api/v1/reviews/{id}/status`.
- `GET /api/v1/dashboard/summary`.
- `GET /api/v1/dashboard/insights` có evidence.
- Contract test cho response schema.

Definition of done:

- Có Postman/Swagger examples.
- Query filter không lỗi khi params rỗng.
- Pagination có `total`, `page`, `page_size`.

### Milestone 3 - Queue + approval backend

Mục tiêu: queue logic nằm ở backend, không chỉ frontend state.

Checklist:

- Queue scoring service cho reviews/alerts/issues/actions.
- Endpoints approve/resolve/bulk approve.
- Audit fields: `approved_by`, `approved_at`, `resolved_at`.
- Unit test cho sort order.
- API không cho approve item đã resolved nếu không idempotent rõ ràng.

Definition of done:

- `/alerts`, `/issues`, `/actions` trả thứ tự queue ổn định.
- Bulk approve trả danh sách item đã đổi trạng thái.
- Tests cover severity/confidence/status edge cases.

### Milestone 4 - AI reply workflow

Mục tiêu: backend hỗ trợ luồng Draft -> Preview -> Approve -> Send.

Checklist:

- `reply_service.create_draft(review_id, tone, language)`.
- LLM prompt tạo draft theo review gốc.
- Lưu draft vào DB.
- `approve` yêu cầu draft text không rỗng.
- `send` chỉ hoạt động khi `status = approved`.
- Gửi mock và lưu `send_status`.

Definition of done:

- Không có endpoint nào tự gửi ngay từ LLM output.
- Test chặn send khi chưa approve.
- Draft có trace model/prompt version.

### Milestone 5 - AI assistant LangGraph

Mục tiêu: thay chat skeleton bằng assistant có intent, evidence, links.

Checklist:

- Node `classify_intent`.
- Node `retrieve_context` dùng review/issue/action services.
- Node `compose_response` trả JSON theo schema.
- Endpoint mới `/api/v1/assistant/chat`.
- Lưu feedback từ user.
- Fallback khi thiếu OpenAI key: dùng deterministic mock response.

Definition of done:

- Các prompt phổ biến trả đúng route/evidence.
- Lỗi LLM trả response recoverable, không crash 500 nếu có fallback.
- Tests mock LLM để chạy offline.

### Milestone 6 - Reporting + export metadata

Mục tiêu: backend tạo report summary phục vụ Demo Day.

Checklist:

- `GET /api/v1/reports`.
- `GET /api/v1/reports/{id}`.
- `POST /api/v1/reports/generate`.
- Report có KPI, insights, evidence, actions.
- Export PDF có thể vẫn ở frontend/mock, backend cung cấp data.

Definition of done:

- Report detail tái tạo được từ DB.
- Có generated timestamp và input range.

### Milestone 7 - Production readiness

Mục tiêu: deploy được lên Render/Fly/Railway hoặc server tương đương.

Checklist:

- Dockerfile chạy migrations/healthcheck hợp lý.
- Env vars production đầy đủ.
- CORS theo domain Vercel.
- Logging JSON cho request/error.
- Rate limit basic cho AI endpoints.
- CI chạy `ruff check`, `pytest`.

Definition of done:

- Deploy URL có `/health` ok.
- Swagger chỉ bật công khai nếu team chấp nhận.
- Không commit `.env`, DB local, AI logs.

---

## 9. Testing strategy

### 9.1 Test pyramid

| Loại test | Mục tiêu | Ví dụ |
|---|---|---|
| Unit tests | Logic nhỏ | queue scoring, confidence bucket, status transition |
| Service tests | Business flow | create draft, approve, send mock |
| API tests | Contract HTTP | reviews filter, alerts bulk approve |
| Agent tests | LangGraph behavior | intent -> evidence -> response |
| Integration tests | DB + API | seed DB, call endpoints |

### 9.2 Test cases bắt buộc

- Empty chat message -> 422.
- Review list pagination không vượt page.
- Approve alert không tồn tại -> 404.
- Send reply chưa approve -> 409.
- AI assistant fallback khi thiếu API key.
- Insight evidence chỉ trả review id tồn tại.
- Bulk approve idempotent hoặc trả lỗi rõ.

### 9.3 Tooling

```bash
pytest
ruff check src tests
uvicorn src.main:app --reload --port 8000
```

Khi thêm DB:

```bash
alembic upgrade head
python -m src.db.seed
```

---

## 10. Security, privacy, reliability

### Security

- Không log raw API key, authorization header.
- Không trả stack trace ra client production.
- Validate mọi input bằng Pydantic.
- Rate limit endpoint AI/draft.
- CORS chỉ whitelist domain thật.

### Privacy

- Review content có thể chứa PII; khi export/report cần hạn chế dữ liệu nhạy cảm.
- Assistant feedback lưu reason nhưng không lưu secret/token từ user.
- Nếu có multi-tenant sau này, mọi query phải scope theo `tenant_id`.

### Reliability

- LLM timeout riêng, không treo request lâu.
- Fallback deterministic cho demo khi OpenAI lỗi.
- Queue/action endpoint nên idempotent nếu user double click.
- Mọi AI output quan trọng phải có trace_id.

---

## 11. Frontend integration plan

### Giai đoạn nối API

1. Giữ mock frontend hiện tại làm fallback.
2. Thêm `NEXT_PUBLIC_API_URL=http://localhost:8000`.
3. Sửa `frontend/src/services/*.ts` gọi backend theo từng domain.
4. Mỗi service có try/catch:
   - Backend ok -> dùng API.
   - Backend lỗi/dev offline -> fallback mock.
5. Không gọi backend trực tiếp từ `content/*.ts`; chỉ gọi qua `services/`.

### Mapping frontend -> backend

| Frontend route | Backend endpoint |
|---|---|
| `/dashboard` | `/api/v1/dashboard/summary`, `/api/v1/dashboard/issues`, `/api/v1/dashboard/trends` |
| `/reviews` | `/api/v1/reviews` or compatibility shim for current `GET /api/reviews` shape |
| `/reviews/import` | `/api/v1/reviews/import` |
| `/reviews/reply` | `/api/v1/reviews/{id}/reply-draft`, `/reply-drafts/{id}/approve`, `/send` |
| `/ai-analysis` | `/api/v1/analysis`, `/api/v1/analysis/run`, `/api/v1/analysis/status/{job_id}` |
| `/ai-assistant` | `/api/v1/assistant/chat` |
| `/alerts` | `/api/v1/alerts` |
| `/recurring-issues` | `/api/v1/dashboard/issues` or `/api/v1/issues` with the `IssueCluster` evidence shape |
| `/priorities` | `/api/v1/recommendations` |
| `/reports` | `/api/v1/reports` |

For exact frontend mock endpoint shapes, mirror `frontend/docs/API_CONTRACT.md` first. The `/api/v1/*` names above are backend-facing equivalents; keep a thin frontend proxy or service mapping if route names differ.

---

## 12. Backlog ưu tiên

### P0 - Cần làm trước

- Data layer + seed DB.
- Reviews API.
- Dashboard summary/insights API.
- Queue scoring service.
- Reply draft approve/send backend.
- Assistant chat response schema T-C-R.

### P1 - Nâng chất lượng sản phẩm

- LangGraph intent routing.
- Evidence retrieval.
- AI feedback endpoint.
- Report generation.
- CSV import.
- Structured logging.

### P2 - Sau Demo Day hoặc khi có thời gian

- Connector thật Google/Booking/TripAdvisor.
- Streaming assistant.
- Authentication/RBAC.
- Multi-tenant.
- Vector store/RAG nâng cao.
- PDF export backend.

---

## 13. Rủi ro và cách giảm thiểu

| Rủi ro | Tác động | Giảm thiểu |
|---|---|---|
| Xây agent trước khi có data model | Agent trả lời đẹp nhưng không kiểm chứng được | Làm DB/API/evidence trước |
| LLM output không ổn định | UI/test khó ổn định | JSON schema, mock LLM trong test |
| Frontend và backend lệch contract | Tốn thời gian debug | Pydantic schemas + OpenAPI + contract tests |
| API key thiếu khi demo | Demo AI lỗi | Fallback deterministic |
| Queue sort gây khó hiểu | User không tin ưu tiên AI | Trả score breakdown/confidence/reason |
| Gửi reply quá sớm | Rủi ro sản phẩm cao | Enforce approve-before-send ở backend |

---

## 14. Definition of done tổng thể

Backend được xem là sẵn sàng demo khi:

- `pytest` pass.
- `ruff check src tests` pass.
- `/health` và `/api/v1/status` ok.
- Có DB seed demo chạy được từ máy mới clone.
- Frontend có thể lấy dashboard/reviews/alerts/issues/actions từ backend.
- AI assistant trả response có `topics`, `confidence`, `evidence`, `links`.
- Reply workflow không thể send nếu chưa approve.
- Swagger/OpenAPI đủ rõ để mentor kiểm tra.
- README hoặc docs có lệnh chạy backend đầy đủ.

---

## 15. Lộ trình đề xuất theo ngày

| Ngày | Trọng tâm | Kết quả |
|---|---|---|
| 1 | Refactor router + error model + status | Backend skeleton sạch |
| 2 | DB models + seed data | Có data thật trong SQLite |
| 3 | Reviews + dashboard API | Frontend bắt đầu nối được API |
| 4 | Queue alerts/issues/actions | Approval workflow backend |
| 5 | Reply draft approve/send | Luồng rủi ro cao được kiểm soát |
| 6 | Assistant LangGraph T-C-R | Chat có evidence/confidence |
| 7 | Tests, docs, Docker/deploy polish | Sẵn sàng demo |

---

## 16. Lệnh chạy mục tiêu

```bash
# Setup
python -m venv .venv
source .venv/Scripts/activate
pip install -r requirements.txt

# DB
alembic upgrade head
python -m src.db.seed

# Dev server
uvicorn src.main:app --reload --port 8000

# Test
pytest
ruff check src tests
```

Swagger:

```text
http://localhost:8000/docs
```

Frontend nối backend:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
CORS_ORIGINS=http://localhost:3000
```
