# Cấu trúc thư mục dự án C2-App-143

> Tài liệu mô tả toàn bộ cấu trúc repo, vai trò từng thư mục/file, và luồng AI logging.
> Cập nhật: 2026-06-16

---

## Checklist onboarding — người clone/pull cần làm gì?

Dùng section này khi **pull code mới** hoặc **clone repo lần đầu**. Các file `.env` **không được commit** — mỗi người phải tạo local từ `.env.example`.

### 1. Yêu cầu máy

| Công cụ | Phiên bản / ghi chú |
|---------|---------------------|
| Docker Desktop | Bật trước khi chạy DB |
| Node.js | 20+ (backend + frontend) |
| Python | 3.11+ (FastAPI AI service) |
| Git | Clone/pull nhánh team |

**Lưu ý Windows:** Nếu đã cài **PostgreSQL native** (service `postgresql-x64-*`) và nó chiếm cổng `5432`, container pgvector sẽ **không nhận kết nối từ host**. Chọn một trong hai:

- Dừng service native: `Stop-Service postgresql-x64-18` (hoặc tương ứng), đặt StartupType = Manual
- Hoặc đổi port trong `docker-compose.dev.yml` (ví dụ `5433:5432`) và sửa `DB_PORT` trong `backend/.env`

### 2. File env cần tạo (copy từ example)

| File nguồn | Copy thành | Ai dùng |
|------------|------------|---------|
| `backend/.env.example` | `backend/.env` | NestJS (DB, JWT, `AI_SERVICE_URL`) |
| `frontend/.env.example` | `frontend/.env` hoặc `frontend/.env.local` | Next.js proxy → backend |
| `.env.example` | `.env` (root) | FastAPI AI (`OPENAI_API_KEY`, `APP_PORT=5000`) |

Password DB chuẩn team: **`123456`** (khớp `backend/.env.example` và `docker-compose.dev.yml`).

### 3. Khởi chạy theo thứ tự

```powershell
# 1) PostgreSQL + pgvector
docker compose -f docker-compose.dev.yml up -d

# 2) Import schema (lần đầu hoặc DB trống)
Get-Content backend\database\01_schema_postgresql.sql -Raw |
  docker exec -i c2_app_143_postgres psql -U postgres -d ai20k_193_review_intelligence

# 3) Backend NestJS
cd backend
copy .env.example .env
npm install
npm run start:dev
# → http://localhost:3005/api/docs

# 4) FastAPI AI (embedding + analyze-review-batch)
cd ..
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
# Lần đầu pip cài sentence-transformers + torch (~ vài GB)
copy .env.example .env
uvicorn src.main:app --reload --host 127.0.0.1 --port 5000
# → http://127.0.0.1:5000/health

# 5) Frontend
cd frontend
copy .env.example .env
npm install
npm run dev
# → http://localhost:3000

# 6) Seed demo (cần backend + AI đang chạy)
cd ..\backend
npm run seed:demo
# Hoặc: node demo-data/seed-demo-data.js
```

### 4. Kiểm tra nhanh

```powershell
# Backend health
curl http://localhost:3005/api/health

# AI embeddings (384 chiều)
curl -X POST http://localhost:5000/api/v1/ai/embeddings `
  -H "Content-Type: application/json" `
  -d "{\"texts\":[\"phong ban wifi cham\"]}"

# Frontend smoke test
cd frontend
npm run smoke
```

### 5. File/folder cần **commit lên Git** (để người khác chạy được)

Đảm bảo các thay đổi sau **đã được push**, không chỉ nằm local:

| Path | Lý do |
|------|-------|
| `docker-compose.dev.yml` | PostgreSQL pgvector cho dev |
| `backend/database/01_schema_postgresql.sql` | Schema có `vector(384)` + HNSW index |
| `01_schema_postgresql.sql` (root) | Bản đồng bộ schema (nếu team dùng) |
| `backend/src/modules/ai-client/` | NestJS gọi FastAPI AI |
| `backend/src/modules/review-embeddings/` | Sinh/tìm embedding pgvector |
| `backend/src/modules/chat/` | Semantic retrieval trong chat |
| `backend/src/modules/pipeline/` | Pipeline gọi AI + sinh embedding |
| `backend/package.json` + `package-lock.json` | Dependency `pgvector` npm |
| `src/services/embedding.py` | MiniLM embedding service |
| `src/api/routes.py`, `src/models/schemas.py` | Endpoint `/api/v1/ai/embeddings` |
| `requirements.txt` | `sentence-transformers` |
| `.env.example`, `backend/.env.example`, `frontend/.env.example` | Mẫu env cho team |
| `PROJECT_MEMEX.md`, `docs/PROJECT_STRUCTURE.md` | Tài liệu onboarding |

**Không commit:** `backend/.env`, `frontend/.env`, `.env`, `.ai-log/`, `node_modules/`, `dist/`, `.venv/`

### 6. Tài liệu khác nên cập nhật (nếu chưa)

| File | Nội dung cần bổ sung |
|------|----------------------|
| `backend/README.md` | Docker pgvector, `AI_SERVICE_URL`, seed, embedding endpoint |
| `README.md` (root) | Quick start monorepo 3 tầng (FE + NestJS + FastAPI) |
| `frontend/docs/API_CONTRACT.md` | Chat trả `relevantReviews` từ vector search |
| `backend/demo-data/README_DEMO.md` | Seed cần AI service port 5000 |

---

## Tổng quan kiến trúc

```
C2-App-143/
│
├── 🎨 frontend/         ReviewAI — Next.js 16 (giao diện người dùng)
├── 🧠 backend/          Review Intelligence API (NestJS + PostgreSQL pgvector)
├── 🤖 src/              FastAPI AI service (embedding + review intelligence, port 5000)
├── 🧪 tests/            Kiểm thử backend tự động
├── 📖 docs/             Tài liệu kỹ thuật + guidebook
├── 🔌 scripts/          AI logging hooks + tiện ích setup
├── 🤖 .cursor/ ...      Cấu hình hook theo từng AI tool
├── 📊 .ai-log/          Log sử dụng AI (tự động, không commit nội dung)
├── 🐳 Docker/CI         Dockerfile, docker-compose, GitHub Actions
└── 📝 JOURNAL/WORKLOG   Nhật ký học tập & quyết định kỹ thuật
```

**Kiến trúc 3 tầng (cập nhật 2026-06-16):**

```
frontend/  ──HTTP──►  frontend/src/app/api/*  ──HTTP──►  backend/ (NestJS :3005)
(Next.js)             (proxy routes)                    │
                                                        ├── PostgreSQL pgvector (:5432)
                                                        └── FastAPI AI (:5000)
                                                              src/ — embedding, analyze-review-batch
```

**Trạng thái tích hợp mới nhất (2026-06-16):**

- **PostgreSQL pgvector:** Docker image `pgvector/pgvector:pg16` qua `docker-compose.dev.yml`; bảng `review_embeddings.embedding` kiểu `vector(384)` + index HNSW cosine (không còn JSONB).
- **FastAPI AI service:** `POST /api/v1/ai/embeddings` (MiniLM 384d) và `POST /api/v1/ai/analyze-review-batch`; chạy port **5000** (khớp `AI_SERVICE_URL` trong `backend/.env`).
- **NestJS ai-client:** Module `backend/src/modules/ai-client/` proxy sang FastAPI; pipeline gọi AI phân tích review.
- **Semantic search:** `review-embeddings.service` sinh/lưu vector và KNN bằng SQL `<=>`; chat trả `context.relevantReviews`.
- Backend JWT đã chuyển sang `JwtModule.registerAsync(...)` với `ConfigService`; `JwtStrategy` đọc cùng `JWT_SECRET` để login/token ổn định hơn.
- Frontend data layer đã dùng pattern `services/` → `app/api/` → UI, kèm header debug `x-data-source: backend|mock`.
- Các màn chính `/reviews`, `/recurring-issues`, `/priorities`, `/trends`, `/dashboard` đã đọc qua Next API proxy thay vì import mock trực tiếp.
- Import review đã đi qua `/api/reviews/import`, gọi backend upload JSON/CSV và pipeline hotel sau import.
- AI Assistant đã đi qua `/api/chat`, proxy tới backend chat service và fallback mock khi backend tắt.
- Smoke test tự động nằm ở `frontend/scripts/test-backend-connection.mjs`, chạy bằng `npm.cmd run smoke`.

---

## ⚠️ Quy tắc bắt buộc khi sửa Frontend

**Trước khi chỉnh sửa bất kỳ file nào trong `frontend/`**, developer và AI agent **phải đọc** 3 tài liệu sau (theo thứ tự):

| # | File | Mục đích |
|---|------|----------|
| 1 | [`frontend/AI-INSTRUCTIONS.md`](../frontend/AI-INSTRUCTIONS.md) | Quy tắc coding, kiến trúc, prompt mẫu, hai luồng UI/data |
| 2 | [`frontend/README.md`](../frontend/README.md) | Bản đồ thư mục, stack, lệnh chạy, cấu trúc route |
| 3 | [`frontend/USER_INTERACTIONS_SPEC.md`](../frontend/USER_INTERACTIONS_SPEC.md) | Hành vi UI/UX, navigation, form, button — source of truth cho test |
| 4 | [`frontend/docs/API_CONTRACT.md`](../frontend/docs/API_CONTRACT.md) | Contract endpoint/request/response frontend expects from backend |
| 5 | [`frontend/docs/FRONTEND_PRD_ALIGNMENT.md`](../frontend/docs/FRONTEND_PRD_ALIGNMENT.md) | Trang thai frontend so voi PRD/schema nhom |
| 6 | [`frontend/docs/CLEANUP_BACKLOG.md`](../frontend/docs/CLEANUP_BACKLOG.md) | File legacy/demo can don sau, khong dung lam backend contract |

**Không được:**
- Sửa frontend mà chưa đọc 3 file trên
- Phá vỡ pattern `types/` → `services/` → `app/api/` khi thêm tính năng data
- Commit `node_modules/`, `.next/`, `dist/`, `.env.local`
- Giữ `.git` lồng trong `frontend/` — frontend là phần của monorepo `C2-App-143`

**Nếu còn `.git` lồng trong `frontend/`**, xóa một lần:

```bash
rm -rf frontend/.git
```

---

## Cây thư mục chi tiết

```
C2-App-143/
│
├── frontend/                         # ⭐ FRONTEND — ReviewAI Tourism Intelligence Platform
│   ├── AI-INSTRUCTIONS.md            # 📌 BẮT BUỘC ĐỌC trước khi sửa frontend
│   ├── README.md                     # 📌 BẮT BUỘC ĐỌC — bản đồ dự án frontend
│   ├── USER_INTERACTIONS_SPEC.md     # 📌 BẮT BUỘC ĐỌC — spec tương tác người dùng
│   ├── docs/                         # Frontend/backend handoff docs
│   │   ├── API_CONTRACT.md           # Endpoint/request/response contract
│   │   ├── FRONTEND_PRD_ALIGNMENT.md # Frontend alignment against PRD/schema
│   │   └── CLEANUP_BACKLOG.md        # Legacy/demo cleanup notes
│   ├── package.json                  # Next.js 16, React 19, Tailwind v4
│   ├── next.config.mjs
│   ├── tsconfig.json
│   ├── public/                       # Static assets (brand-icons, resorts, hero…)
│   ├── scripts/                      # Tooling: verify-setup, smoke test, extract/convert pages
│   │   └── test-backend-connection.mjs # Smoke test backend direct + frontend proxy + page render
│   └── src/
│       ├── app/                      # Next.js App Router
│       │   ├── (app)/                # Layout app chính (dashboard, reviews, AI…)
│       │   │   ├── dashboard/
│       │   │   ├── reviews/
│       │   │   ├── ai-analysis/
│       │   │   ├── ai-assistant/
│       │   │   ├── alerts/
│       │   │   ├── competitor/
│       │   │   ├── priorities/
│       │   │   ├── trends/
│       │   │   ├── recurring-issues/
│       │   │   ├── reports/
│       │   │   ├── settings/
│       │   │   ├── users/
│       │   │   ├── integrations/
│       │   │   └── layout.tsx
│       │   ├── api/                  # Next.js API routes (backend-first proxy + mock fallback)
│       │   │   ├── dashboard/ reviews/ alerts/ health/      # view endpoints
│       │   │   ├── analysis/ analysis/run/ analysis/status/[jobId]/
│       │   │   ├── dashboard/issues/ dashboard/trends/
│       │   │   ├── recommendations/
│       │   │   ├── chat/                                      # AI assistant proxy
│       │   │   └── reviews/import/                          # real JSON/CSV import proxy
│       │   ├── login/ register/ onboarding/ …
│       │   ├── layout.tsx
│       │   └── globals.css
│       ├── components/               # React components (ai/, layout/, demo/, import/, HtmlPage…)
│       │   ├── ai/                   # AiChatPanel: calls /api/chat, Stop/Retry/Report
│       │   ├── demo/                 # Backend-aware dashboard/reviews/issues/priorities/trends screens
│       │   └── import/               # ReviewImportWizard: JSON/CSV upload + pipeline trigger
│       ├── config/                   # routes.ts (34 trang), app-nav.ts
│       ├── content/                  # HTML Stitch demo content (*.ts)
│       ├── lib/                      # Utilities, backend-api, mock-data, demo-data, navigation
│       ├── services/                 # Data layer: backend adapters, source-aware services, mock fallback
│       │   ├── data-source.ts        # ServiceResult + x-data-source helpers
│       │   ├── chat.ts               # /api/chat backend proxy service + mock fallback
│       │   ├── imports.ts            # JSON/CSV upload + pipeline service
│       │   └── reviews/issues/recommendations/trends/dashboard/analysis/alerts
│       ├── styles/                   # stitch-components.css
│       └── types/                    # TypeScript types: dashboard/reviews/alerts (legacy) + schema.ts (normalized entities)
│
├── backend/                          # ⭐ BACKEND — NestJS Review Intelligence API
│   ├── database/
│   │   └── 01_schema_postgresql.sql  # PostgreSQL schema (+ pgvector extension, vector(384))
│   ├── demo-data/
│   │   ├── seed-demo-data.js
│   │   ├── cleanup-demo-data.js
│   │   └── reviews_sample.*
│   ├── src/
│   │   ├── database/entities/        # TypeORM entities (review-embedding: vector column)
│   │   ├── modules/                  # auth, uploads, dashboard, issues, recommendations, chat, pipeline...
│   │   │   ├── ai-client/            # Proxy FastAPI AI (embeddings, analyze-review-batch)
│   │   │   ├── review-embeddings/    # Sinh/lưu vector + KNN search pgvector
│   │   │   ├── auth/                 # registerAsync JWT config + JwtStrategy ConfigService
│   │   │   ├── uploads/              # reviews/json-body + reviews/csv-file import endpoints
│   │   │   ├── pipeline/             # POST /api/pipeline/hotels/:hotelId/run (+ embedding step)
│   │   │   └── chat/                 # POST /api/chat/hotels/:hotelId/ask (+ semantic retrieval)
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── .env.example                  # DB password 123456, AI_SERVICE_URL=http://localhost:5000
│   ├── package.json                  # + dependency pgvector (npm)
│   └── README.md
│
├── src/                              # FastAPI AI service (embedding + review intelligence)
│   ├── main.py                       # Entry point FastAPI, CORS, mount router
│   ├── config.py                     # Pydantic Settings — đọc biến từ .env
│   │
│   ├── api/                          # Lớp HTTP API
│   │   └── routes.py                 # /chat, /ai/embeddings, /ai/analyze-review-batch, /status
│   │
│   ├── agents/                       # LangGraph AI Agent (chat scaffold)
│   │   ├── graph.py                  # Định nghĩa state graph (nodes + edges)
│   │   ├── state.py                  # AgentState schema (TypedDict)
│   │   ├── nodes/
│   │   │   └── example_node.py       # analyze_node, respond_node (mẫu)
│   │   └── tools/
│   │       └── example_tool.py       # Tool mẫu cho agent (@tool)
│   │
│   ├── models/
│   │   └── schemas.py                # Pydantic: Chat, Embedding, AnalyzeReviewBatch DTOs
│   │
│   └── services/
│       ├── embedding.py              # MiniLM 384d embeddings (sentence-transformers)
│       ├── ingestion.py              # Text normalize + language detect
│       ├── pii_guard.py              # PII anonymization
│       ├── sentiment_analyzer.py     # ABSA 8 aspects
│       ├── error_clustering.py       # DBSCAN issue clustering
│       ├── responder.py              # Suggested review responses
│       └── llm.py                    # Wrapper gọi LLM (OpenAI qua LangChain)
│
├── tests/                            # pytest suite (backend)
│   ├── conftest.py
│   ├── test_agents/test_graph.py
│   └── test_api/test_routes.py
│
├── scripts/                          # Scripts tiện ích & AI logging
│   ├── _pyrun.sh / _pyrun.cmd
│   ├── log_hook.py                   # Hook tự động: Cursor, Claude, Codex, Gemini, Copilot
│   ├── log_antigravity.py            # Quét transcript Antigravity khi git push
│   ├── log_manual.py                 # Log thủ công: ChatGPT, Gemini Web, v.v.
│   ├── submit_log.py                 # Gửi .ai-log/session.jsonl lên server chấm điểm
│   ├── setup_hooks.sh / setup_hooks.ps1
│   └── setup.sh
│
├── .ai-log/                          # AI usage logs (auto-generated, jsonl gitignored)
├── .cursor/ .claude/ .codex/ .gemini/ .github/ .agents/
│
├── docs/
│   ├── PROJECT_STRUCTURE.md          # ← File này
│   ├── architecture_diagram.md
│   └── guide/                        # Technical Guidebook (10 chương)
│
├── eval/                             # Bằng chứng đánh giá agent
├── presentation/                     # Slide Demo Day
│
├── .env                              # ⚠️ Biến môi trường THẬT — KHÔNG commit
├── .env.example                      # FastAPI AI: OPENAI_API_KEY, APP_PORT=5000, EMBEDDING_*
├── docker-compose.dev.yml            # PostgreSQL pgvector:16 cho local dev (port 5432)
├── docker-compose.yml                # FastAPI container (production-style)
├── Dockerfile                        # Backend container
├── 01_schema_postgresql.sql          # Schema đồng bộ với backend/database/ (pgvector)
├── Makefile
├── requirements.txt                  # Python deps (+ sentence-transformers)
├── ruff.toml
│
├── ARCHITECTURE.md
├── README.md
├── README_boilerplate.md
├── JOURNAL.md
└── WORKLOG.md
```

> **Phân biệt `src/`:** `backend/src/` = NestJS API mà frontend kết nối. `src/` ở root = **FastAPI AI service** (embedding + review intelligence), NestJS gọi qua `AI_SERVICE_URL`. `frontend/src/` = Next.js frontend.

---

## Vai trò từng phần

### `frontend/` — ReviewAI Platform (Next.js)

| Thành phần | Vai trò |
|------------|---------|
| `docs/` | Frontend/backend handoff docs: API contract, PRD alignment, cleanup backlog |
| `src/app/(app)/` | ~30 màn hình dashboard (reviews, AI, alerts, reports…) |
| `src/app/(app)/reviews/import/` | Route import review theo normalized import batch flow |
| `src/app/api/` | Next.js API routes: backend-first proxy, `x-data-source`, mock fallback |
| `src/app/api/analysis`, `dashboard`, `dashboard/issues`, `dashboard/trends`, `recommendations`, `reviews`, `reviews/import`, `chat` | Backend-connected routes documented in `frontend/docs/API_CONTRACT.md` |
| `src/components/` | UI components: `HtmlPage`, layout, AI chat widget |
| `src/components/ai/AiChatPanel.tsx` | AI Assistant UI; gọi `/api/chat`, hỗ trợ stop/retry/report, hiển thị topic/confidence/evidence |
| `src/components/demo/ReviewWorkspace.tsx` | `/reviews`; đọc `/api/reviews`, fallback/loading/error state |
| `src/components/demo/IntelligenceWorkspace.tsx` | `/recurring-issues`; đọc `/api/dashboard/issues`, map evidence reviews |
| `src/components/demo/OperationsWorkspace.tsx` | `/priorities`; đọc `/api/recommendations` |
| `src/components/demo/MarketWorkspace.tsx` | `/trends`; đọc `/api/dashboard/trends` |
| `src/components/demo/DashboardHome.tsx` | `/dashboard`; tổng hợp reviews/issues/recommendations/trends qua API proxy |
| `src/components/import/ReviewImportWizard.tsx` | Review import wizard: preview JSON/CSV, POST `/api/reviews/import`, trigger pipeline |
| `src/content/` | HTML Stitch demo (luồng UI tạm thời) |
| `src/services/` + `src/types/` | Luồng data chuẩn (ưu tiên khi thêm tính năng) |
| `src/services/data-source.ts` | `ServiceResult<T>`, `backendResult`, `mockResult`, `jsonWithSource`, header `x-data-source` |
| `src/services/backend-adapters.ts` | Adapter đổi shape backend sang normalized frontend model |
| `src/services/reviews.ts`, `issues.ts`, `recommendations.ts`, `trends.ts`, `dashboard.ts`, `analysis.ts`, `alerts.ts` | Backend-first service + mock fallback |
| `src/services/imports.ts` | Import JSON/CSV lên backend, tự inject `hotelId`/`platformId`, optional run pipeline |
| `src/services/chat.ts` | AI chat service: gọi backend chat endpoint, map context thành evidence, fallback mock |
| `src/types/schema.ts` | Normalized ReviewAI entity/enums used for backend handoff |
| `src/config/routes.ts` | Định nghĩa 34 route — đồng bộ với `USER_INTERACTIONS_SPEC.md` |

### Frontend route/service/backend mapping

| UI / API surface | Component / Route | Service | Backend endpoint/module | Fallback |
|------------------|-------------------|---------|--------------------------|----------|
| `/reviews` | `src/components/demo/ReviewWorkspace.tsx` + `src/app/api/reviews/route.ts` | `src/services/reviews.ts` | `backend/src/modules/reviews` | Mock reviews |
| `/recurring-issues` | `src/components/demo/IntelligenceWorkspace.tsx` + `src/app/api/dashboard/issues/route.ts` | `src/services/issues.ts` | `backend/src/modules/dashboard`, `issues` | Mock issue clusters |
| `/priorities` | `src/components/demo/OperationsWorkspace.tsx` + `src/app/api/recommendations/route.ts` | `src/services/recommendations.ts` | `backend/src/modules/recommendations` | Mock recommendations |
| `/trends` | `src/components/demo/MarketWorkspace.tsx` + `src/app/api/dashboard/trends/route.ts` | `src/services/trends.ts` | `backend/src/modules/dashboard` trend metrics | Mock trend metrics |
| `/dashboard` | `src/components/demo/DashboardHome.tsx` + `src/app/api/dashboard/route.ts` | `src/services/dashboard.ts` + route-level fetches | Dashboard/reviews/issues/recommendations/trends modules | Mock aggregate data |
| `/reviews/import` | `src/components/import/ReviewImportWizard.tsx` + `src/app/api/reviews/import/route.ts` | `src/services/imports.ts` | `uploads` + `pipeline` modules | Mock import batch/job |
| `/ai-assistant` + floating widget | `src/components/ai/AiChatPanel.tsx` + `src/app/api/chat/route.ts` | `src/services/chat.ts` | `backend/src/modules/chat` | `ai-assistant-mock.ts` |
| API debug source | All connected `src/app/api/**/route.ts` | `src/services/data-source.ts` | N/A | Header stays `mock` |

**Chạy frontend:**

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

**Nối NestJS backend local**: tạo `frontend/.env` (hoặc `.env.local`) từ `frontend/.env.example`:

```env
BACKEND_API_URL=http://localhost:3005
BACKEND_API_TIMEOUT_MS=2500
BACKEND_PIPELINE_TIMEOUT_MS=180000
BACKEND_DEMO_HOTEL_ID=1
BACKEND_ADMIN_EMAIL=admin@ai20k.com
BACKEND_ADMIN_PASSWORD=123456
```

Sau `npm run seed:demo`, cập nhật `BACKEND_DEMO_HOTEL_ID` nếu seed in ra hotel id khác `1`.

Backend `.env` cần PostgreSQL + `AI_SERVICE_URL=http://localhost:5000`. Xem [Checklist onboarding](#checklist-onboarding--người-clonepull-cần-làm-gì) và `backend/README.md`.

### `backend/` — NestJS Review Intelligence API

| File / thu muc | Vai tro |
|----------------|---------|
| `src/main.ts` | Bootstrap NestJS, Swagger, CORS, validation |
| `src/app.module.ts` | Module root, TypeORM config |
| `src/modules/ai-client/` | Gọi FastAPI: `/api/v1/ai/embeddings`, `/api/v1/ai/analyze-review-batch` |
| `src/modules/review-embeddings/` | Sinh vector MiniLM 384d, lưu pgvector, KNN search `<=>` |
| `src/modules/auth/auth.module.ts` | JWT module config dùng `JwtModule.registerAsync(...)` + `ConfigService` |
| `src/modules/auth/jwt.strategy.ts` | Validate bearer token bằng cùng `JWT_SECRET` từ config |
| `src/modules/uploads` | JSON/CSV review import: `/api/uploads/reviews/json-body`, `/api/uploads/reviews/csv-file` |
| `src/modules/pipeline` | Run hotel analysis pipeline + sinh embedding sau phân tích |
| `src/modules/dashboard` | Dashboard overview/trends/issues summary |
| `src/modules/issues`, `recommendations`, `chat` | Core APIs; chat có semantic retrieval qua `relevantReviews` |
| `database/01_schema_postgresql.sql` | Schema có `CREATE EXTENSION vector`, `embedding vector(384)`, HNSW index |
| `demo-data/seed-demo-data.js` | Seed demo hotel/platform/reviews/pipeline (cần backend + AI :5000) |

**Luồng JWT hiện tại:**

```
POST /api/auth/login
  → AuthService sign token
  → JwtModule.registerAsync(ConfigService)
  → JwtStrategy validate Bearer token with same JWT_SECRET
```

Nếu `JWT_SECRET` không có trong `.env`, backend dùng default nội bộ để môi trường local/demo không bị fail cứng. Khi deploy thật vẫn nên set `JWT_SECRET` riêng.

**Frontend smoke test:**

```powershell
cd frontend
$env:EXPECT_SOURCE="backend"
npm.cmd run smoke
```

`EXPECT_SOURCE` là optional:

- `backend`: assert các proxy chính trả `x-data-source: backend`.
- `mock`: assert fallback mock khi backend tắt.
- Không set: chỉ báo cáo mixed/backend/mock để debug.

### `src/` — FastAPI AI service (embedding + review intelligence)

| File / thư mục | Vai trò |
|----------------|---------|
| `main.py` | FastAPI app, CORS, `/health` |
| `config.py` | Đọc `.env`: API keys, port, CORS |
| `api/routes.py` | `POST /api/v1/chat`, `/ai/embeddings`, `/ai/analyze-review-batch`, `GET /status` |
| `services/embedding.py` | MiniLM `paraphrase-multilingual-MiniLM-L12-v2` → vector 384d |
| `services/ingestion.py`, `pii_guard.py`, `sentiment_analyzer.py`, `error_clustering.py`, `responder.py` | Pipeline phân tích review |
| `agents/graph.py` | LangGraph chat scaffold |

**Luồng embedding (chat semantic search):**

```
NestJS review-embeddings → POST /api/v1/ai/embeddings → embedding.py (MiniLM)
  → lưu vector(384) vào PostgreSQL pgvector
  → chat search: ORDER BY embedding <=> query_vector
```

**Luồng phân tích review:**

```
NestJS pipeline → POST /api/v1/ai/analyze-review-batch → ingestion → PII → ABSA → clustering → responder
```

**Chạy local:**

```powershell
pip install -r requirements.txt
uvicorn src.main:app --reload --host 127.0.0.1 --port 5000
```

Lần đầu gọi `/ai/embeddings` sẽ tải model MiniLM (~470MB) nếu chưa có cache.

---

## Danh sách file liên quan đến thay đổi backend-first

### pgvector + AI integration (2026-06-16)

| File | Thay đổi / vai trò |
|------|--------------------|
| `docker-compose.dev.yml` | Image `pgvector/pgvector:pg16`, password `123456`, volume `postgres_data` |
| `backend/database/01_schema_postgresql.sql` | `CREATE EXTENSION vector`, `embedding vector(384)`, HNSW index |
| `src/services/embedding.py` | MiniLM embedding 384d cho pgvector |
| `src/api/routes.py` | `POST /api/v1/ai/embeddings` |
| `backend/src/modules/ai-client/` | NestJS client gọi FastAPI AI |
| `backend/src/modules/review-embeddings/review-embeddings.service.ts` | Sinh/lưu vector, KNN `<=>` |
| `backend/src/database/entities/review-embedding.entity.ts` | Cột `embedding` (pgvector transformer) |
| `backend/src/modules/chat/chat.service.ts` | Trả `context.relevantReviews` từ vector search |
| `backend/src/modules/pipeline/pipeline.service.ts` | Bước sinh embedding sau pipeline |
| `backend/package.json` | Dependency npm `pgvector` |
| `requirements.txt` | `sentence-transformers` cho embedding local |

### Backend foundation

| File | Thay đổi / vai trò |
|------|--------------------|
| `backend/src/modules/auth/auth.module.ts` | JWT config dùng `registerAsync` và `ConfigService`; đọc `JWT_SECRET`, `JWT_EXPIRES_IN` |
| `backend/src/modules/auth/jwt.strategy.ts` | Validate token bằng secret từ config, đồng bộ với module ký token |
| `backend/src/modules/chat/chat.service.ts` | Trả lời câu hỏi dựa trên hotel, review count, issue clusters, recommendations |
| `backend/src/modules/uploads/uploads.controller.ts` | Endpoint nhập review JSON/CSV |
| `backend/src/modules/uploads/uploads.service.ts` | Parse/import review, trả `importBatchId`, `totalRows`, `importedCount`, `failedCount` |
| `backend/src/modules/pipeline` | Chạy pipeline phân tích sau import |

### Frontend proxy/data layer

| File | Thay đổi / vai trò |
|------|--------------------|
| `frontend/src/lib/backend-api.ts` | Helper gọi NestJS backend, login lấy token, timeout, FormData-safe headers |
| `frontend/src/services/data-source.ts` | Chuẩn hóa `ServiceResult<T>` và header `x-data-source` |
| `frontend/src/services/backend-adapters.ts` | Map backend response sang frontend normalized data |
| `frontend/src/services/reviews.ts` | Backend-first reviews service + mock fallback |
| `frontend/src/services/issues.ts` | Backend-first recurring issues service + evidence mapping |
| `frontend/src/services/recommendations.ts` | Backend-first recommendation service |
| `frontend/src/services/trends.ts` | Backend-first trend metrics service |
| `frontend/src/services/dashboard.ts` | Dashboard aggregate service |
| `frontend/src/services/analysis.ts` | Analysis service, run/status endpoints |
| `frontend/src/services/imports.ts` | JSON/CSV import, inject `hotelId`/`platformId`, run pipeline |
| `frontend/src/services/chat.ts` | Chat proxy service + mock fallback |
| `frontend/src/services/index.ts` | Re-export service helpers/types |

### Frontend API routes

| Route file | Endpoint |
|------------|----------|
| `frontend/src/app/api/reviews/route.ts` | `GET /api/reviews` |
| `frontend/src/app/api/dashboard/issues/route.ts` | `GET /api/dashboard/issues` |
| `frontend/src/app/api/dashboard/trends/route.ts` | `GET /api/dashboard/trends` |
| `frontend/src/app/api/recommendations/route.ts` | `GET /api/recommendations` |
| `frontend/src/app/api/dashboard/route.ts` | `GET /api/dashboard` |
| `frontend/src/app/api/analysis/route.ts` | `GET /api/analysis` |
| `frontend/src/app/api/analysis/run/route.ts` | `POST /api/analysis/run` |
| `frontend/src/app/api/analysis/status/[jobId]/route.ts` | `GET /api/analysis/status/:jobId` |
| `frontend/src/app/api/reviews/import/route.ts` | `GET/POST /api/reviews/import` |
| `frontend/src/app/api/chat/route.ts` | `POST /api/chat` |
| `frontend/src/app/api/alerts/route.ts` | `GET /api/alerts` |

### Frontend UI

| File | Màn hình / luồng |
|------|------------------|
| `frontend/src/components/demo/ReviewWorkspace.tsx` | `/reviews` đọc `/api/reviews` |
| `frontend/src/components/demo/IntelligenceWorkspace.tsx` | `/recurring-issues` đọc `/api/dashboard/issues` |
| `frontend/src/components/demo/OperationsWorkspace.tsx` | `/priorities` đọc `/api/recommendations` |
| `frontend/src/components/demo/MarketWorkspace.tsx` | `/trends` đọc `/api/dashboard/trends` |
| `frontend/src/components/demo/DashboardHome.tsx` | `/dashboard` tổng hợp proxy routes |
| `frontend/src/components/import/ReviewImportWizard.tsx` | `/reviews/import` upload JSON/CSV thật + pipeline |
| `frontend/src/components/ai/AiChatPanel.tsx` | AI Assistant gọi `/api/chat` |

### Verification

| File | Vai trò |
|------|--------|
| `frontend/scripts/test-backend-connection.mjs` | Smoke test backend direct, frontend proxy, pages render, backend/mock source |
| `frontend/package.json` | Script `npm run smoke` |

---

## AI Product UX — bài học từ workshop 22/04/2026

Nguồn tham khảo: [AI Product Design · UX Patterns & Prototyping](https://vibery-studio.github.io/ai20k-build-phase/resources/workshop-0422/slides.html).

Workshop nhấn mạnh rằng chất lượng sản phẩm AI không chỉ nằm ở việc LLM trả lời hay, mà nằm ở **trải nghiệm tin cậy**: user hiểu AI đang làm gì, có quyền sửa khi AI sai, và luôn có đường phục hồi khi lỗi xảy ra.

### Framework T-C-R bắt buộc cho tính năng AI

| Chữ | Ý nghĩa | Áp dụng vào ReviewAI |
|-----|---------|----------------------|
| **T — Transparency** | Cho user thấy AI đang làm gì, dựa vào đâu, tự tin mức nào | AI Assistant, AI Analysis, Dashboard insight phải có topic, confidence, bằng chứng review gốc hoặc lý do phân loại |
| **C — Control** | User có thể dừng, sửa, duyệt, override, báo sai | Chat có Stop/Retry/Report wrong answer; reply review phải cho sửa nháp trước khi gửi |
| **R — Recovery** | Khi lỗi hoặc input mơ hồ, app có cảnh báo và đường quay lại | Input quá ngắn chỉ cảnh báo, không chặn; lỗi API hiển thị retry; trạng thái loading không để màn hình trống |

### 7 UI pattern AI cần nhớ

| Pattern | Khi dùng | Màn hình ReviewAI phù hợp |
|---------|----------|---------------------------|
| **Chat + context panel** | User hỏi đáp với AI, cần panel bên cạnh để hiện nguồn/trạng thái/confidence | `/ai-assistant`, floating AI widget |
| **Upload → dashboard** | User đưa dữ liệu thô, AI tổng hợp thành KPI/chart/insight | Import review, dashboard, reports |
| **Query → structured result** | User hỏi bằng tiếng tự nhiên, AI trả bảng/chart/kết quả có cấu trúc | `/ai-analysis`, `/trends`, dashboard query sau này |
| **Wizard + inline audit** | Form nhiều bước, AI kiểm tra ngay khi user nhập | `/onboarding/*`, `/settings`, cấu hình nguồn dữ liệu |
| **Draft → approve → send** | AI soạn nháp, user duyệt rồi mới gửi ra ngoài | `/reviews/reply` |
| **Queue + approval** | AI xử lý hàng loạt, người dùng duyệt theo hàng đợi | `/reviews`, `/alerts`, `/recurring-issues`, `/priorities` |
| **Real-time streaming** | Voice/chat/live task cần phản hồi liên tục | AI chat streaming trong tương lai |

### Nguyên tắc UX cho ReviewAI

- Không để insight AI là "hộp đen": mỗi insight quan trọng nên có `confidence`, `topic/aspect`, và 3-5 review gốc làm bằng chứng.
- Với hành động không thể thu hồi như gửi phản hồi lên OTA/email, luôn dùng luồng **draft → preview → approve → send**.
- Với queue review/alert/issue, ưu tiên item mà AI **kém chắc chắn hoặc rủi ro cao** lên trước để con người kiểm tra.
- Loading phải có trạng thái rõ: skeleton, typing, progress, hoặc text "đang phân tích"; không để vùng AI trống.
- Lỗi API/LLM phải có nút thử lại và giữ lại input cuối cùng của user.
- Cảnh báo input mơ hồ nên là **warn only**, không block, trừ khi đó là lỗi bắt buộc về bảo mật/pháp lý.
- Khi user báo AI sai, lưu feedback đó để hiện trong dashboard nội bộ hoặc queue kiểm duyệt.

### Kế hoạch chỉnh sửa ReviewAI theo T-C-R

| Giai đoạn | Mục tiêu | File/khu vực chính | Kết quả mong muốn |
|----------|----------|--------------------|-------------------|
| 1 | Nâng AI Assistant thành **Chat + context panel** | `frontend/src/components/ai/`, `frontend/src/lib/ai-assistant-mock.ts`, `frontend/src/app/(app)/ai-assistant/page.tsx` | Mỗi câu trả lời có topic, confidence, link liên quan, nút Stop/Retry/Report |
| 2 | Chuẩn hóa `/reviews/reply` thành **Draft → approve → send** | `frontend/src/content/review-reply.ts` hoặc component React mới, `frontend/src/types/reviews.ts`, `frontend/src/services/reviews.ts` | User sửa nháp, xem preview, xác nhận trước khi gửi |
| 3 | Biến reviews/alerts/issues thành **Queue + approval** | `frontend/src/content/reviews.ts`, `alerts.ts`, `recurring-issues.ts`, `priorities.ts` hoặc các component demo tương ứng | Có filter, bulk action, trạng thái xử lý, sắp xếp theo severity/confidence |
| 4 | Thêm evidence cho dashboard/AI analysis | `frontend/src/lib/mock-data.ts`, `frontend/src/types/dashboard.ts`, `frontend/src/services/dashboard.ts`, `frontend/src/content/ai-analysis.ts` | KPI/insight có review mẫu và lý do AI phân tích |
| 5 | Thêm Recovery chung cho luồng AI | `frontend/src/components/ai/AiChatPanel.tsx`, `frontend/src/components/AiAssistantView.tsx`, `src/api/routes.py` khi nối backend thật | Warning input ngắn, error bubble, retry, giữ lại last prompt |
| 6 | Cập nhật spec/test sau khi UI thật hơn | `frontend/USER_INTERACTIONS_SPEC.md`, tests frontend nếu có | Spec phản ánh đúng T-C-R và không còn mô tả nhầm placeholder là tính năng thật |

**Thứ tự ưu tiên đề xuất:** làm giai đoạn 1 trước, vì AI Assistant là nơi thể hiện T-C-R rõ nhất và có thể tái dùng pattern cho các trang khác. Sau đó làm `/reviews/reply`, vì đây là luồng có rủi ro cao nhất nếu AI gửi nội dung ra ngoài mà thiếu bước duyệt.

### `tests/` — Kiểm thử backend

```bash
pytest
# hoặc: make test
```

### `scripts/` — AI Logging

| Script | Khi nào chạy |
|--------|--------------|
| `log_hook.py` | Mỗi prompt trong IDE (tự động) |
| `log_antigravity.py` | Trước `git push` |
| `log_manual.py` | ChatGPT / web tool (thủ công) |
| `submit_log.py` | Sau log_antigravity khi push |

---

## Biến môi trường

### Root `.env` (FastAPI AI — copy từ `.env.example`)

```env
OPENAI_API_KEY=sk-your-key-here
APP_PORT=5000
APP_HOST=0.0.0.0
CORS_ORIGINS=http://localhost:3000,http://localhost:3005
EMBEDDING_MODEL=paraphrase-multilingual-MiniLM-L12-v2
EMBEDDING_DIM=384
```

### `backend/.env` (NestJS — copy từ `backend/.env.example`)

```env
APP_PORT=3005
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=123456
DB_DATABASE=ai20k_193_review_intelligence
JWT_SECRET=change_me_for_local_development
JWT_EXPIRES_IN=7d
AI_SERVICE_URL=http://localhost:5000
```

### `frontend/.env` hoặc `frontend/.env.local` (copy từ `frontend/.env.example`)

```env
BACKEND_API_URL=http://localhost:3005
BACKEND_API_TIMEOUT_MS=2500
BACKEND_DEMO_HOTEL_ID=1
BACKEND_ADMIN_EMAIL=admin@ai20k.com
BACKEND_ADMIN_PASSWORD=123456
```

---

## AI Logging — Cách hoạt động

```
IDE hook → log_hook.py → .ai-log/session.jsonl
Web tool → log_manual.py → .ai-log/session.jsonl
git push → log_antigravity.py + submit_log.py → AI_LOG_SERVER
```

Cài hook (một lần):

```powershell
powershell -ExecutionPolicy Bypass -File scripts\setup_hooks.ps1
```

---

## Lệnh thường dùng

```powershell
# ── PostgreSQL pgvector (Docker) ──
docker compose -f docker-compose.dev.yml up -d

# ── FastAPI AI (:5000) ──
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn src.main:app --reload --host 127.0.0.1 --port 5000

# ── NestJS backend (:3005) ──
cd backend
copy .env.example .env
npm install
npm run start:dev
# Swagger: http://localhost:3005/api/docs
npm run seed:demo

# ── Frontend (:3000) ──
cd frontend
copy .env.example .env
npm install
npm run dev

# ── Smoke test ──
cd frontend
$env:EXPECT_SOURCE="backend"
npm run smoke
```

---

## Deliverables Demo Day — map file

| # | Deliverable | Vị trí |
|---|-------------|--------|
| 1 | Source code | `src/` + `frontend/` |
| 2 | README | `README.md` |
| 3 | Architecture | `docs/architecture_diagram.md`, `ARCHITECTURE.md` |
| 4 | AI logs | LangSmith + `.ai-log/` |
| 5 | Live URL | Backend Render + Frontend Vercel |
| 6–7 | Video + Pitch | `presentation/` |
| 8 | Journal | `JOURNAL.md` |
| 9 | Worklog | `WORKLOG.md` |
| 10 | Evaluation | `eval/` |

---

## Quy tắc Git & Push (bắt buộc)

Áp dụng cho **mọi thành viên team** và **AI agent** (Cursor, Claude, Copilot, v.v.) khi làm việc trên repo này.

### Không tự động push

- **KHÔNG** tự ý `git push` sau khi commit, sửa code, hay hoàn thành task
- **KHÔNG** push lên remote trừ khi user **yêu cầu rõ ràng** (ví dụ: "push lên", "đẩy code lên GitHub")
- **KHÔNG** force push (`git push --force`) trừ khi user chỉ định cụ thể
- Commit local được phép khi user yêu cầu; push luôn cần xác nhận riêng

### Chỉ push vào nhánh phụ `hieu-dev`

Nhánh làm việc duy nhất khi push:

| Mục | Giá trị |
|-----|---------|
| Nhánh | `hieu-dev` |
| URL | https://github.com/AI20K-Build-Cohort-2/C2-App-143/tree/hieu-dev |

**Không push** trực tiếp lên `main`, `developer`, hay nhánh khác — trừ khi user chỉ định khác.

**Lệnh push đúng** (chỉ chạy khi được bảo):

```bash
git checkout hieu-dev
git push origin hieu-dev
```

Hoặc lần đầu set upstream:

```bash
git push -u origin hieu-dev
```

### Tóm tắt cho AI agent

```
✅ Được: sửa code local, commit khi user yêu cầu
❌ Không: tự push sau mỗi task
✅ Push: chỉ khi user nói rõ + chỉ nhánh hieu-dev
❌ Không: push main / developer / nhánh khác (mặc định)
```

---

## Ghi chú

- `.ai-log/*.jsonl` bị **gitignore**
- `.env`, `backend/.env`, `frontend/.env` / `frontend/.env.local` **không commit**
- `node_modules/`, `.next/` **không commit**
- `frontend/` không có `.git` riêng — thuộc monorepo `C2-App-143`
- Nhánh push mặc định: **`hieu-dev`** — xem [Quy tắc Git & Push](#quy-tắc-git--push-bắt-buộc)
- Nhánh chính (`main`) chỉ đồng bộ khi team/ BTC quyết định merge — không push trực tiếp từ dev
