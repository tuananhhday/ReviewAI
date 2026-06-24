# Cấu trúc thư mục dự án C2-App-143

> Tài liệu mô tả toàn bộ cấu trúc repo, vai trò từng thư mục/file, và luồng AI logging.
> Cập nhật: 2026-06-19

---

## Checklist onboarding — người clone/pull cần làm gì?

Dùng section này khi **pull code mới** hoặc **clone repo lần đầu**. Các file `.env` **không được commit** — mỗi người phải tạo local từ `.env.example`.

> **Đã setup rồi, chỉ cần mở máy chạy lại?** → nhảy thẳng tới [§ 3b. Chạy lại lần sau (PowerShell)](#3b-chạy-lại-lần-sau-powershell--windows).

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

### 3. Khởi chạy theo thứ tự (lần đầu / setup)

Dùng khi **clone mới**, chưa `npm install` / `pip install`, hoặc DB trống cần import schema.

```powershell
# 1) PostgreSQL + pgvector
docker compose -f docker-compose.dev.yml up -d

# 2) Import schema (lần đầu hoặc DB trống)
Get-Content backend\database\01_schema_postgresql.sql -Raw |
  docker exec -i c2_app_143_postgres psql -U postgres -d ai20k_193_review_intelligence

# 2b) Migration OTP quên mật khẩu (cần cho /forgot-password)
Get-Content backend\sql\password_reset_tokens.sql |
  docker exec -i c2_app_143_postgres psql -U postgres -d ai20k_193_review_intelligence

# 3) Backend NestJS
cd backend
copy .env.example .env
npm install
npm run start:dev
# → http://localhost:3005/api/docs
# ⚠ Windows: nếu EPERM trên dist/, xem [Chạy lại lần sau](#chạy-lại-lần-sau-powershell--windows)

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

### 3b. Chạy lại lần sau (PowerShell — Windows)

> **Cách chạy trực tiếp đã kiểm thực tế** trên Windows (2026-06-16). Dùng mỗi khi mở máy, pull code, hoặc restart stack — **không cần** copy `.env` / `npm install` lại nếu đã setup.

**Giả định:** Docker Desktop bật; `backend/.env`, `frontend/.env`, `.env` (root) đã có; `.venv` và `node_modules` đã cài.

**Chạy từ root repo** (`C2-App-143/`):

```powershell
$ROOT = (Get-Location).Path

# ── 1) PostgreSQL pgvector (bỏ qua nếu container đã Up) ──
docker compose -f docker-compose.dev.yml up -d
docker ps --filter "name=c2_app_143_postgres" --format "{{.Names}} {{.Status}}"

# ── 2) FastAPI AI :5000 (cửa sổ riêng, minimized) ──
Start-Process -FilePath "$ROOT\.venv\Scripts\uvicorn.exe" `
  -ArgumentList "src.main:app","--reload","--host","127.0.0.1","--port","5000" `
  -WorkingDirectory $ROOT -WindowStyle Minimized
# Swagger: http://localhost:5000/docs

# ── 3) NestJS backend :3005 ──
# ⚠ npm run start:dev hay bị EPERM: unlink backend\dist\*.js (file bị IDE khóa).
# Cách ổn định: build một lần rồi chạy trực tiếp dist/main.js
cd backend
npx nest build
Start-Process -FilePath "node" -ArgumentList "dist/main.js" `
  -WorkingDirectory "$ROOT\backend" -WindowStyle Minimized
cd ..
# Swagger: http://localhost:3005/api/docs

# ── 4) Frontend :3000 (cửa sổ riêng) ──
Start-Process -FilePath "npm.cmd" -ArgumentList "run","dev" `
  -WorkingDirectory "$ROOT\frontend" -WindowStyle Minimized
# App: http://localhost:3000
```

**Kiểm tra nhanh + mở trình duyệt:**

```powershell
# Đợi ~5–15 giây rồi chạy:
Invoke-WebRequest http://localhost:5000/health -UseBasicParsing   # → status ok
Invoke-WebRequest http://localhost:3005/api/health -UseBasicParsing
Invoke-WebRequest http://localhost:3000 -UseBasicParsing

Start-Process "http://localhost:3000"      # ReviewAI UI
Start-Process "http://localhost:5000/docs"   # FastAPI Swagger
Start-Process "http://localhost:3005/api/docs"  # NestJS Swagger
```

**Đăng nhập demo:** `admin@ai20k.com` / `123456`

| Service | Port | URL |
|---------|------|-----|
| Frontend | 3000 | http://localhost:3000 |
| NestJS API | 3005 | http://localhost:3005/api |
| FastAPI AI | 5000 | http://localhost:5000/docs |
| PostgreSQL | 5432 | Docker `c2_app_143_postgres` |

**Lưu ý quan trọng:**

- **Backend EPERM:** Nếu `npm run start:dev` hoặc `nest build` báo `EPERM: operation not permitted, unlink ...\dist\...`:
  1. Dừng process `node dist/main.js` / `node dist-new/main.js` cũ (thường chiếm port 3005).
  2. Nếu vẫn không xóa được `backend/dist/` → **đổi tên** thư mục (`Rename-Item dist dist-locked-<timestamp>`) rồi `npx nest build` tạo `dist/` mới.
  3. Cursor **tsserver** có thể giữ handle trên file compiled — restart IDE hoặc xóa `dist-locked-*` sau khi đóng backend workspace tab.
  4. Chạy ổn định: `npx nest build` + `node dist/main.js` (không dùng `dist-new/` — đó chỉ là workaround tạm).
- **FastAPI lần đầu gọi embedding:** Model MiniLM (~470MB) tải khi gọi `POST /api/v1/ai/embeddings` lần đầu — có thể chậm 1–2 phút.
- **Native PostgreSQL Windows:** Service `postgresql-x64-*` chiếm `5432` → container pgvector không nhận kết nối. Dừng service native trước khi chạy Docker (xem mục 1).
- **Sau khi sửa code backend:** Chạy lại `npx nest build` rồi kill process `node dist/main.js` cũ và Start-Process lại (hoặc dùng `start:dev` nếu EPERM đã hết).

**Dừng service (khi cần):**

```powershell
# Tìm process theo port
Get-NetTCPConnection -LocalPort 3000,3005,5000 -ErrorAction SilentlyContinue |
  Select-Object LocalPort, OwningProcess -Unique

# Dừng theo PID (thay <PID>)
Stop-Process -Id <PID> -Force

# Dừng PostgreSQL Docker
docker compose -f docker-compose.dev.yml down
```

**Thứ tự khuyến nghị mỗi lần mở máy:** Docker → FastAPI → NestJS (build + node) → Frontend → mở browser.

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
| `backend/package.json` + `package-lock.json` | Dependency `pgvector` npm; `nodemailer` (password reset email) |
| `src/services/embedding.py` | MiniLM embedding service |
| `src/api/routes.py`, `src/models/schemas.py` | Endpoint `/api/v1/ai/embeddings` |
| `requirements.txt` | `sentence-transformers` |
| `.env.example`, `backend/.env.example`, `frontend/.env.example` | Mẫu env cho team |
| `backend/sql/password_reset_tokens.sql` | Migration bảng OTP quên mật khẩu |
| `frontend/src/proxy.ts` | Route guard JWT cookie theo Next.js Proxy convention |
| `frontend/src/app/api/auth/` | Proxy login/register/forgot-password |
| `PROJECT_MEMEX.md`, `docs/PROJECT_STRUCTURE.md` | Tài liệu onboarding |

**Không commit:** `backend/.env`, `frontend/.env`, `.env`, `.ai-log/`, `node_modules/`, `dist/`, `.venv/`, `dist-locked-*/`

### 6. Tài liệu liên quan (đã đồng bộ)

| File | Nội dung |
|------|----------|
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

**Kiến trúc 3 tầng (cập nhật 2026-06-19):**

```
frontend/  ──HTTP──►  frontend/src/app/api/*  ──HTTP──►  backend/ (NestJS :3005)
(Next.js)             (proxy routes)                    │
       │                                                ├── PostgreSQL pgvector (:5432)
       │ proxy.ts (cookie JWT)                          └── FastAPI AI (:5000)
       └── /login, /register, /forgot-password              src/ — embedding, analyze-review-batch
           → cookie reviewai-auth-token → protected (app) routes
```

**Trạng thái tích hợp mới nhất (2026-06-19):**

- **PostgreSQL pgvector:** Docker image `pgvector/pgvector:pg16` qua `docker-compose.dev.yml`; bảng `review_embeddings.embedding` kiểu `vector(384)` + index HNSW cosine (không còn JSONB).
- **FastAPI AI service:** `POST /api/v1/ai/embeddings` (MiniLM 384d) và `POST /api/v1/ai/analyze-review-batch`; chạy port **5000** (khớp `AI_SERVICE_URL` trong `backend/.env`).
- **NestJS ai-client:** Module `backend/src/modules/ai-client/` proxy sang FastAPI; pipeline gọi AI phân tích review.
- **Semantic search:** `review-embeddings.service` sinh/lưu vector và KNN bằng SQL `<=>`; chat trả `context.relevantReviews`.
- Backend JWT đã chuyển sang `JwtModule.registerAsync(...)` với `ConfigService`; `JwtStrategy` đọc cùng `JWT_SECRET` để login/token ổn định hơn.
- **Auth end-to-end (mới):** Login/register qua Next proxy `/api/auth/*`; JWT lưu `localStorage` + cookie `reviewai-auth-token`; `frontend/src/proxy.ts` bảo vệ route app (redirect `/login?redirect=` hoặc `?expired=true`).
- **Quên/đặt lại mật khẩu (mới):** Backend `POST /api/auth/forgot-password`, `verify-otp`, `reset-password`; bảng `password_reset_tokens` (`backend/sql/password_reset_tokens.sql`); OTP gửi email qua SMTP hoặc log ra console nếu chưa cấu hình SMTP.
- **Frontend auth UI (mới):** `components/auth/` (ForgotPasswordForm, ResetPasswordForm, LoginAuthBanner); trang `/forgot-password`, `/reset-password`; `HtmlPage.tsx` xử lý submit login/register (fix nút submit không navigate sớm).
- Frontend data layer đã dùng pattern `services/` → `app/api/` → UI, kèm header debug `x-data-source: backend|mock`.
- Các màn chính `/reviews`, `/recurring-issues`, `/priorities`, `/trends`, `/dashboard` đã đọc qua Next API proxy thay vì import mock trực tiếp.
- Import review đã đi qua `/api/reviews/import`, gọi backend upload JSON/CSV và pipeline hotel sau import.
- AI Assistant đã đi qua `/api/chat`, proxy tới backend chat service và fallback mock khi backend tắt.
- Workspace demo (`DashboardHome`, `ReviewWorkspace`, `OperationsWorkspace`, …) đã gắn handler cho nút/link trước đó không hoạt động; `AppHeader` sync, logo trong app chỉ hiển thị thương hiệu và không điều hướng về trang giới thiệu, `AppSidebar` logout xóa session rồi về `/`.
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
│       │   ├── (app)/                # Layout app chính (dashboard, reviews, AI…) — bảo vệ bởi proxy.ts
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
│       │   │   ├── auth/           # login, register, forgot-password, verify-otp, reset-password
│       │   │   ├── dashboard/ reviews/ alerts/ health/
│       │   │   ├── analysis/ analysis/run/ analysis/status/[jobId]/
│       │   │   ├── dashboard/issues/ dashboard/trends/
│       │   │   ├── recommendations/
│       │   │   ├── chat/
│       │   │   └── reviews/import/
│       │   ├── demo/                 # Public demo: video placeholder, UI gallery, demo journey
│       │   ├── login/ register/ forgot-password/ reset-password/ onboarding/ …
│       │   ├── layout.tsx
│       │   └── globals.css
│       ├── proxy.ts                  # Route guard: cookie JWT, redirect /login
│       ├── components/
│       │   ├── auth/                 # ForgotPasswordForm, ResetPasswordForm, LoginAuthBanner, AuthPublicShell
│       │   ├── ai/                   # AiChatPanel: calls /api/chat, Stop/Retry/Report
│       │   ├── demo/                 # Backend-aware workspaces + wired button handlers
│       │   ├── import/               # ReviewImportWizard
│       │   ├── layout/               # AppHeader, AppSidebar, FlashToast, sidebar-context
│       │   └── HtmlPage.tsx          # Stitch HTML + login/register form submit handlers
│       ├── config/                   # routes.ts, app-nav.ts
│       ├── content/                  # HTML Stitch/demo content (*.ts), gồm landing/audiences/public-integrations/demo
│       ├── lib/
│       │   ├── auth-session.ts       # localStorage + cookie reviewai-auth-token
│       │   ├── auth-api-proxy.ts     # Helper proxy auth routes → NestJS
│       │   ├── jwt-utils.ts          # JWT decode/expiry (Edge-safe)
│       │   ├── backend-api.ts        # Server-side backend client
│       │   └── navigation.ts         # resolveRouteFromButton/Form (auth submit excluded)
│       ├── services/
│       │   ├── auth.ts               # loginWithCredentials, registerAccount
│       │   ├── password-reset.ts     # forgot/verify/reset client
│       │   ├── data-source.ts
│       │   ├── chat.ts
│       │   ├── imports.ts
│       │   └── reviews/issues/recommendations/trends/dashboard/analysis/alerts
│       ├── styles/                   # stitch-components.css
│       └── types/                    # TypeScript types: dashboard/reviews/alerts (legacy) + schema.ts (normalized entities)
│
├── backend/                          # ⭐ BACKEND — NestJS Review Intelligence API
│   ├── database/
│   │   └── 01_schema_postgresql.sql  # PostgreSQL schema (+ pgvector extension, vector(384))
│   ├── sql/
│   │   └── password_reset_tokens.sql # Migration OTP quên mật khẩu (chạy riêng sau schema)
│   ├── demo-data/
│   │   ├── seed-demo-data.js
│   │   ├── cleanup-demo-data.js
│   │   └── reviews_sample.*
│   ├── src/
│   │   ├── database/entities/        # TypeORM entities (review-embedding, password-reset-token…)
│   │   ├── modules/                  # auth, uploads, dashboard, issues, recommendations, chat, pipeline...
│   │   │   ├── ai-client/            # Proxy FastAPI AI (embeddings, analyze-review-batch)
│   │   │   ├── review-embeddings/    # Sinh/lưu vector + KNN search pgvector
│   │   │   ├── auth/                 # login/register + forgot-password OTP flow
│   │   │   │   ├── auth.controller.ts    # POST login, register, forgot-password, verify-otp, reset-password, GET me
│   │   │   │   ├── password-reset.service.ts
│   │   │   │   ├── mail.service.ts         # nodemailer; log OTP console nếu chưa có SMTP
│   │   │   │   └── dto/password-reset.dto.ts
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
| `src/app/demo/` | Public demo route: video placeholder, ảnh giao diện dạng khung, hướng dẫn nhanh |
| `src/app/(app)/reviews/import/` | Route import review theo normalized import batch flow |
| `src/app/loading.tsx`, `src/app/(app)/loading.tsx` | Route-level loading UI cho public routes và app shell |
| `src/app/api/` | Next.js API routes: backend-first proxy, `x-data-source`, mock fallback |
| `src/app/api/analysis`, `dashboard`, `dashboard/issues`, `dashboard/trends`, `recommendations`, `reviews`, `reviews/import`, `chat` | Backend-connected routes documented in `frontend/docs/API_CONTRACT.md` |
| `src/components/` | UI components: `HtmlPage`, layout, AI chat widget |
| `src/components/ai/AiChatPanel.tsx` | AI Assistant UI; gọi `/api/chat`, hỗ trợ stop/retry/report, hiển thị topic/confidence/evidence |
| `src/components/ui/KineticDotsLoader.tsx` | Loader dùng chung cho route transition và loading state trong các workspace |
| `src/components/demo/ReviewWorkspace.tsx` | `/reviews`; đọc `/api/reviews`, fallback/loading/error state |
| `src/components/demo/IntelligenceWorkspace.tsx` | `/recurring-issues`; đọc `/api/dashboard/issues`, map evidence reviews |
| `src/components/demo/OperationsWorkspace.tsx` | `/priorities`; đọc `/api/recommendations` |
| `src/components/demo/MarketWorkspace.tsx` | `/trends`; đọc `/api/dashboard/trends` |
| `src/components/demo/DashboardHome.tsx` | `/dashboard`; tổng hợp reviews/issues/recommendations/trends qua API proxy |
| `src/components/import/ReviewImportWizard.tsx` | Review import wizard: preview JSON/CSV, POST `/api/reviews/import`, trigger pipeline |
| `src/content/` | HTML Stitch/demo content (landing, audiences, public integrations, demo, auth/onboarding) |
| `src/services/` + `src/types/` | Luồng data chuẩn (ưu tiên khi thêm tính năng) |
| `src/services/data-source.ts` | `ServiceResult<T>`, `backendResult`, `mockResult`, `jsonWithSource`, header `x-data-source` |
| `src/services/backend-adapters.ts` | Adapter đổi shape backend sang normalized frontend model |
| `src/services/reviews.ts`, `issues.ts`, `recommendations.ts`, `trends.ts`, `dashboard.ts`, `analysis.ts`, `alerts.ts` | Backend-first service + mock fallback |
| `src/services/imports.ts` | Import JSON/CSV lên backend, tự inject `hotelId`/`platformId`, optional run pipeline |
| `src/services/chat.ts` | AI chat service: gọi backend chat endpoint, map context thành evidence, fallback mock |
| `src/types/schema.ts` | Normalized ReviewAI entity/enums used for backend handoff |
| `src/config/routes.ts` | Định nghĩa 35 route — đồng bộ với `USER_INTERACTIONS_SPEC.md` |
| `src/proxy.ts` | Bảo vệ route `(app)/*`: đọc cookie `reviewai-auth-token`, redirect `/login?redirect=` hoặc `?expired=true`; `/demo` là public |
| `src/lib/auth-session.ts` | Lưu/xóa session: `localStorage` + cookie HttpOnly-safe client cookie |
| `src/lib/jwt-utils.ts` | Decode JWT, kiểm tra hết hạn (Edge proxy) |
| `src/services/auth.ts` | `loginWithCredentials`, `registerAccount` → `/api/auth/*` |
| `src/services/password-reset.ts` | Client forgot/verify/reset password |
| `src/components/auth/*` | UI quên mật khẩu, reset, banner login |
| `src/components/HtmlPage.tsx` | Submit login/register; **không** navigate sớm khi click nút submit auth |
| `src/components/layout/AppSidebar.tsx` | Logo sidebar không điều hướng; logout: `clearAuthSession()` + redirect `/` |
| `src/components/layout/AppHeader.tsx` | Logo breadcrumb không điều hướng; nút đồng bộ + flash feedback |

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
| `/login`, `/register` | `HtmlPage` + `src/app/api/auth/login|register/route.ts` | `src/services/auth.ts` | `backend/src/modules/auth` | Form error inline |
| `/forgot-password`, `/reset-password` | `components/auth/*` + `src/app/api/auth/forgot-password|verify-otp|reset-password` | `src/services/password-reset.ts` | `PasswordResetService` + `mail.service` | OTP log console nếu không SMTP |
| Route guard `(app)/*` | `src/proxy.ts` | `src/lib/auth-session.ts`, `jwt-utils.ts` | JWT từ `POST /api/auth/login` | Redirect public `/login` |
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
| `src/modules/auth/auth.module.ts` | JWT config dùng `JwtModule.registerAsync(...)` + `ConfigService` |
| `src/modules/auth/auth.controller.ts` | `login`, `register`, `forgot-password`, `verify-otp`, `reset-password`, `GET me` |
| `src/modules/auth/password-reset.service.ts` | OTP hash (bcrypt), rate limit, JWT reset token, đổi mật khẩu |
| `src/modules/auth/mail.service.ts` | Gửi email OTP (nodemailer); dev: log OTP ra console nếu thiếu `SMTP_*` |
| `src/modules/auth/jwt.strategy.ts` | Validate bearer token bằng cùng `JWT_SECRET` từ config |
| `src/database/entities/password-reset-token.entity.ts` | Entity bảng `password_reset_tokens` |
| `src/modules/users/users.service.ts` | `findByEmailIgnoreCase`, `updatePassword` (dùng bởi password reset) |
| `sql/password_reset_tokens.sql` | DDL bảng OTP — chạy migration riêng sau schema chính |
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
  → Frontend lưu accessToken vào localStorage + cookie reviewai-auth-token
  → proxy.ts đọc cookie → cho phép (app) routes

POST /api/auth/forgot-password → MailService (SMTP hoặc log OTP)
POST /api/auth/verify-otp      → reset_token (JWT ngắn hạn)
POST /api/auth/reset-password  → update password_hash (validate ≥8 ký tự + số + hoa)
```

**Luồng quên mật khẩu (dev không SMTP):**

1. Gọi `POST /api/auth/forgot-password` với email.
2. Đọc OTP trong log backend: `[MailService] SMTP chưa cấu hình — OTP cho …`.
3. `POST /api/auth/verify-otp` → nhận `reset_token`.
4. `POST /api/auth/reset-password` với `reset_token` + `new_password`.

> **Lưu ý:** Mật khẩu demo `123456` dùng được cho login/register/seed nhưng **không** pass validation reset API (yêu cầu ≥8 ký tự). Admin demo mặc định vẫn là `admin@ai20k.com` / `123456`.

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

### Auth + Route Guards (2026-06-19)

| File | Thay đổi / vai trò |
|------|--------------------|
| `frontend/src/proxy.ts` | Route guard: public paths, cookie JWT, redirect login; public allowlist gồm `/demo` |
| `frontend/src/lib/auth-session.ts` | Session localStorage + cookie `reviewai-auth-token` |
| `frontend/src/lib/jwt-utils.ts` | JWT decode/expiry cho Edge proxy |
| `frontend/src/lib/auth-api-proxy.ts` | Proxy helper auth routes → NestJS |
| `frontend/src/services/auth.ts` | Client login/register |
| `frontend/src/services/password-reset.ts` | Client forgot/verify/reset |
| `frontend/src/app/api/auth/login/route.ts` | Proxy `POST /api/auth/login` |
| `frontend/src/app/api/auth/register/route.ts` | Proxy `POST /api/auth/register` |
| `frontend/src/app/api/auth/forgot-password/route.ts` | Proxy forgot-password |
| `frontend/src/app/api/auth/verify-otp/route.ts` | Proxy verify-otp |
| `frontend/src/app/api/auth/reset-password/route.ts` | Proxy reset-password |
| `frontend/src/components/auth/ForgotPasswordForm.tsx` | UI OTP 6 ô + verify |
| `frontend/src/components/auth/ResetPasswordForm.tsx` | UI đặt mật khẩu mới |
| `frontend/src/components/auth/LoginAuthBanner.tsx` | Banner `?expired=true`, `?reset=true` |
| `frontend/src/components/auth/AuthPublicShell.tsx` | Layout chung trang auth |
| `frontend/src/components/HtmlPage.tsx` | Submit login/register; fix click submit không navigate sớm |
| `frontend/src/components/layout/AppSidebar.tsx` | Logo trong app không điều hướng; logout xóa session rồi về trang giới thiệu `/` |
| `frontend/src/app/forgot-password/page.tsx`, `reset-password/page.tsx` | Trang quên/đặt lại mật khẩu |
| `backend/src/modules/auth/password-reset.service.ts` | OTP, reset token, đổi password |
| `backend/src/modules/auth/mail.service.ts` | Email OTP (nodemailer) |
| `backend/src/modules/auth/dto/password-reset.dto.ts` | DTO forgot/verify/reset |
| `backend/src/database/entities/password-reset-token.entity.ts` | Entity TypeORM |
| `backend/sql/password_reset_tokens.sql` | Migration PostgreSQL |
| `backend/.env.example` | Biến `SMTP_*` |
| `backend/package.json` | Dependency `nodemailer` |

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
| `backend/src/modules/auth/password-reset.service.ts` | Luồng OTP + reset token + cập nhật password |
| `backend/src/modules/auth/mail.service.ts` | Gửi email OTP; fallback log console khi dev |
| `backend/sql/password_reset_tokens.sql` | DDL bảng OTP |
| `backend/src/modules/chat/chat.service.ts` | Trả lời câu hỏi dựa trên hotel, review count, issue clusters, recommendations |
| `backend/src/modules/uploads/uploads.controller.ts` | Endpoint nhập review JSON/CSV |
| `backend/src/modules/uploads/uploads.service.ts` | Parse/import review, trả `importBatchId`, `totalRows`, `importedCount`, `failedCount` |
| `backend/src/modules/pipeline` | Chạy pipeline phân tích sau import |
| `frontend/src/lib/auth-session.ts` | Auth session + cookie cho route guard |
| `frontend/src/proxy.ts` | Next.js Proxy route guard |
| `frontend/src/services/auth.ts` | Login/register client service |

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
| `frontend/src/app/api/auth/login/route.ts` | `POST /api/auth/login` |
| `frontend/src/app/api/auth/register/route.ts` | `POST /api/auth/register` |
| `frontend/src/app/api/auth/forgot-password/route.ts` | `POST /api/auth/forgot-password` |
| `frontend/src/app/api/auth/verify-otp/route.ts` | `POST /api/auth/verify-otp` |
| `frontend/src/app/api/auth/reset-password/route.ts` | `POST /api/auth/reset-password` |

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
| `frontend/src/components/ui/KineticDotsLoader.tsx` | Loader dùng chung khi chuyển trang hoặc tải dữ liệu lâu |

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

# SMTP (tùy chọn — nếu bỏ trống, OTP quên mật khẩu log ra console backend)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=noreply@reviewai.local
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

**Hàng ngày (Windows):** xem [§ 3b. Chạy lại lần sau](#3b-chạy-lại-lần-sau-powershell--windows) — copy block PowerShell `$ROOT = ...` và chạy từ root repo.

**Setup lần đầu / seed / smoke test:**

```powershell
# ── PostgreSQL pgvector (Docker) ──
docker compose -f docker-compose.dev.yml up -d

# ── FastAPI AI (:5000) — terminal foreground (dev có log) ──
.\.venv\Scripts\Activate.ps1
uvicorn src.main:app --reload --host 127.0.0.1 --port 5000

# ── NestJS backend (:3005) — nếu start:dev không EPERM ──
cd backend
npm run start:dev
# Hoặc (Windows ổn định): npx nest build && node dist/main.js

# ── Frontend (:3000) ──
cd frontend
npm run dev

# ── Seed demo (backend + AI đang chạy) ──
cd backend
npm run seed:demo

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
