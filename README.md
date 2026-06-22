# 🤖 AI20K Agent Template — ReviewAI (C2-App-143)

Template chính thức cho học viên **VinUni AI20K Build Phase** — monorepo **ReviewAI Tourism Intelligence** gồm Frontend (Next.js), Backend API (NestJS), FastAPI AI service, và PostgreSQL pgvector.

> 📖 **Technical Guidebook:** [phoenix.note.transformerlabs.ai/technical-book](https://phoenix.note.transformerlabs.ai/technical-book)  
> 📁 **Cấu trúc & onboarding team:** [`docs/PROJECT_STRUCTURE.md`](docs/PROJECT_STRUCTURE.md)

## ⚡ Quick Start — ReviewAI Monorepo (3 tầng)

### Yêu cầu hệ thống

Docker Desktop, Node.js 20+, Python 3.11+

### ⚙️ Các Biến Môi Trường (Environment Variables)

Hệ thống cần cấu hình biến môi trường riêng tại cả 3 tầng. Hãy tạo và chỉnh sửa các file `.env` tương ứng:

#### 1. Root `.env` (Dành cho FastAPI AI Service)
Tạo file `.env` ở thư mục gốc của dự án từ [`.env.example`](file:///.env.example):
```env
# ---- LLM Configuration ----
OPENAI_API_KEY=sk-proj-... # OpenAI API Key của bạn (hoặc config GEMINI_API_KEY/OPENROUTER_API_KEY)
OPENAI_MODEL=gpt-4o-mini

# ---- Database ----
DATABASE_URL=postgresql://postgres:password@localhost:5432/ai20k_193_review_intelligence

# ---- Vector Store ----
CHROMA_PERSIST_DIR=./data/chroma

# ---- App Config ----
APP_ENV=development
APP_PORT=5000
APP_HOST=127.0.0.1
CORS_ORIGINS=http://localhost:3000,http://localhost:3005

# ---- LangSmith (AI Tracing & Logs) ----
LANGCHAIN_API_KEY=lsv2_pt_...
LANGCHAIN_PROJECT=VinUniFinal
LANGCHAIN_TRACING_V2=true

# ---- AI Hook Logging (BTC VinUni) ----
AI_LOG_SERVER=https://ai-logs.note.transformerlabs.ai/api/ingest
AI_LOG_API_KEY=ai20k_...
AI_LOG_DIR=.ai-log
```

#### 2. Backend `backend/.env` (Dành cho NestJS API)
Tạo file `backend/.env` từ [`backend/.env.example`](file:///backend/.env.example):
```env
APP_PORT=3005
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=123456 # Password PostgreSQL chuẩn team
DB_DATABASE=ai20k_193_review_intelligence

JWT_SECRET=change_me_for_local_development
JWT_EXPIRES_IN=7d

UPLOAD_DIR=uploads
AI_SERVICE_URL=http://localhost:5000
```

#### 3. Frontend `frontend/.env` (Dành cho Next.js UI)
Tạo file `frontend/.env` từ [`frontend/.env.example`](file:///frontend/.env.example):
```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
BACKEND_API_URL=http://localhost:3005
BACKEND_API_TIMEOUT_MS=2500
BACKEND_PIPELINE_TIMEOUT_MS=180000
BACKEND_ADMIN_EMAIL=admin@ai20k.com
BACKEND_ADMIN_PASSWORD=123456
BACKEND_DEMO_HOTEL_ID=1 # Id của resort Đà Nẵng sau khi seed dữ liệu
```

---

### 🚀 Các Bước Thiết Lập (Setup Instructions)

#### Bước 1: Khởi tạo database PostgreSQL pgvector (Docker)
```bash
docker compose -f docker-compose.dev.yml up -d

# Import database schema ban đầu (Windows PowerShell)
Get-Content backend\database\01_schema_postgresql.sql -Raw | docker exec -i c2_app_143_postgres psql -U postgres -d ai20k_193_review_intelligence

# Hoặc trên Linux/macOS
docker exec -i c2_app_143_postgres psql -U postgres -d ai20k_193_review_intelligence < backend/database/01_schema_postgresql.sql
```

#### Bước 2: Chạy FastAPI AI service (port 5000)
```bash
python3 -m venv .venv
source .venv/bin/activate  # Trên Windows: .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn src.main:app --reload --host 127.0.0.1 --port 5000
```

#### Bước 3: Chạy NestJS backend (port 3005)
Mở một terminal mới:
```bash
cd backend
npm install
npm run start:dev

# Chạy seed dữ liệu demo (khởi tạo hotel, reviews mẫu và vector embeddings)
npm run seed:demo
```

#### Bước 4: Chạy Frontend (port 3000)
Mở một terminal mới:
```bash
cd frontend
npm install
npm run dev
# Để chạy smoke test tự động
npm run smoke
```

---

### 💬 Câu Hỏi Chatbot Mẫu (Chatbot Sample Queries)

Khi sử dụng widget **AI Chat Assistant** trên giao diện Next.js, bạn có thể gửi các câu hỏi mẫu sau đây để kiểm tra khả năng truy vấn ngữ cảnh (RAG qua pgvector) và tóm tắt lỗi vận hành:

1. **Truy vấn lỗi thiết bị & cơ sở vật chất:**
   - *"Khách hàng phàn nàn gì nhiều nhất về phòng 302? Có lỗi thiết bị nào lặp lại không?"*
   - *"Tóm tắt các phản hồi tiêu cực liên quan đến máy điều hòa phòng 104."*
2. **Truy vấn quy trình vận hành & dịch vụ:**
   - *"Khách hàng nói gì về thời gian check-in và thủ tục nhận phòng ở sảnh lobby?"*
   - *"Nhận xét của du khách về chất lượng đồ ăn sáng buffet tại nhà hàng như thế nào?"*
3. **Truy vấn phản ánh về nhân viên & thái độ phục vụ:**
   - *"Có phản hồi tiêu cực nào về thái độ của nhân viên lễ tân hay hỗ trợ khách hàng không?"*
4. **Hỏi đáp về phương án khắc phục:**
   - *"Đề xuất hành động sửa chữa ưu tiên dựa trên các phàn nàn về điều hòa chảy nước của tuần qua."*
5. **Yêu cầu hỗ trợ soạn thư (Smart Responder):**
   - *"Hãy soạn một thư xin lỗi khách hàng tên Nguyễn Văn An ở phòng 302 về sự cố điều hòa. Hãy nhớ tuân thủ rào cản tài chính nghiêm ngặt, chỉ xin lỗi và hứa khắc phục chứ tuyệt đối không tặng voucher hay bồi thường."*

---

### URL local

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| NestJS API | http://localhost:3005/api |
| Swagger Docs | http://localhost:3005/api/docs |
| FastAPI AI | http://localhost:5000/health |
| PostgreSQL | localhost:5432 |


---

## 🎯 Template này dùng để làm gì?

Khi tham gia AI20K Build Phase, mỗi đội cần xây dựng một AI Agent hoàn chỉnh — từ kiến trúc, code, test, đến deploy. Thay vì bắt đầu từ con số không, template này cung cấp:

- **Cấu trúc thư mục chuẩn** — đã được thiết kế theo best practices (separation of concerns)
- **Code mẫu** cho các phần cốt lõi: LangGraph agent, FastAPI API, config, schemas
- **Docker + CI/CD sẵn** — Dockerfile multi-stage, GitHub Actions workflow
- **Hướng dẫn kỹ thuật 10 chương** — từ clone template đến nộp bài Demo Day
- **Checklist 10 deliverables** — đảm bảo không bỏ sót yêu cầu BTC
- **AI Usage Logging tự động** — Pre-configured hooks cho Claude Code, Cursor, Codex, Gemini CLI, Antigravity, và GitHub Copilot

## ⚡ Quick Start — Template gốc (FastAPI only)

Phần dưới mô tả template AI Agent gốc. **Dự án ReviewAI hiện tại** dùng Quick Start monorepo ở trên.

### Bước 1: Fork hoặc Clone

```bash
# Clone template
git clone https://github.com/AI20K-Build-Cohort-2/starter-code-template.git team-YOUR_TEAM_NAME
cd team-YOUR_TEAM_NAME

# Xóa git history cũ và khởi tạo lại
rm -rf .git
git init
git add .
git commit -m "feat: khởi tạo dự án từ template"
```

### Bước 2: Setup môi trường

```bash
# Tạo virtual environment
python3.11 -m venv .venv
source .venv/bin/activate

# Cài dependencies
pip install -e ".[dev]"

# Cấu hình API keys
cp .env.example .env
# Mở .env và thêm OPENAI_API_KEY của bạn
# Đồng thời cập nhật AI_LOG_API_KEY bằng key riêng từ link mời của BTC
# (giá trị trong .env.example chỉ là placeholder)
```

### Bước 3: Cài AI Logging Hooks

```bash
# Linux / macOS / Git Bash
bash scripts/setup_hooks.sh

# Windows PowerShell
# powershell -ExecutionPolicy Bypass -File scripts\setup_hooks.ps1
```

Hooks tự động log mọi AI prompt khi dùng Claude Code, Cursor, Codex, Gemini CLI, Antigravity, hoặc GitHub Copilot. Không cần thao tác thủ công.

### Bước 4: Chạy server

```bash
# Chạy FastAPI backend
uvicorn src.main:app --reload --port 8000

# Mở Swagger UI
# http://localhost:8000/docs
```

### Bước 5: Đọc hướng dẫn

📖 Mở **[Technical Guidebook](https://phoenix.note.transformerlabs.ai/technical-book)** và làm theo từng chương.

## 📁 Cấu trúc dự án (ReviewAI monorepo)

```
C2-App-143/
├── frontend/              # Next.js 16 — ReviewAI UI
├── backend/               # NestJS — Review Intelligence API + pgvector
├── src/                   # FastAPI AI — embedding + analyze-review-batch (:5000)
├── docker-compose.dev.yml # PostgreSQL pgvector:16 cho local dev
├── docs/                  # Guidebook + PROJECT_STRUCTURE.md
├── scripts/               # AI logging hooks
└── tests/                 # pytest (FastAPI)
```

Chi tiết: [`docs/PROJECT_STRUCTURE.md`](docs/PROJECT_STRUCTURE.md)

## 📁 Cấu trúc template gốc (src/)

```
├── src/
│   ├── agents/           # 🧠 LangGraph Agent
│   │   ├── graph.py      #    State graph (nodes + edges)
│   │   ├── state.py      #    State schema (TypedDict)
│   │   ├── nodes/        #    Node functions
│   │   └── tools/        #    Agent tools (@tool)
│   ├── api/              # 🌐 FastAPI Backend
│   │   └── routes.py     #    API endpoints
│   ├── models/           # 📋 Pydantic schemas
│   ├── services/         # 🔧 Business logic (LLM, etc.)
│   ├── config.py         # ⚙️ Pydantic Settings
│   └── main.py           # 🚀 App entry point
├── tests/                # 🧪 pytest suite
│   ├── test_agents/      #    Agent/graph tests
│   └── test_api/         #    API endpoint tests
├── scripts/              # 🔌 AI Logging Hooks
│   ├── log_hook.py       #    Auto-log cho Claude/Cursor/Codex/Gemini/Copilot
│   ├── log_antigravity.py#    Antigravity IDE prompt scanner
│   ├── log_manual.py     #    Manual log cho ChatGPT / web tools
│   ├── submit_log.py     #    Submit logs on git push
│   └── setup_hooks.sh    #    One-time hook installer
├── .claude/ .codex/ .cursor/ .gemini/  # Per-tool hook configs
├── .agents/              # Antigravity rules + workflows
├── .ai-log/              # 📊 AI usage logs (auto-generated)
├── docs/
│   ├── guide/            # 📖 Technical Guidebook (10 chapters)
│   └── architecture_diagram.md
├── eval/                 # 📊 Evaluation results
├── presentation/         # 🎤 Demo Day slides
├── .github/workflows/    # ⚡ CI/CD (GitHub Actions)
├── .github/hooks/        # 🪝 Copilot hook config
├── Dockerfile            # 🐳 Multi-stage build
├── docker-compose.yml    # 🐙 Full stack orchestration
└── README_boilerplate.md # 📝 README template cho đội của bạn
```

## 📚 Technical Guidebook — 10 Chương

| Chương | Nội dung | Thời gian |
|---------|----------|-----------|
| 1 | Lời mở đầu — Mục tiêu, cách sử dụng | 15 phút |
| 2 | Khởi tạo dự án — Clone, setup, git workflow | 4 giờ |
| 3 | Thiết kế kiến trúc — 3-tier, diagrams, ADR | 6 giờ |
| 4 | **LangGraph Agent** — State, nodes, edges, tools, RAG | 8 giờ |
| 5 | FastAPI — Routes, validation, error handling, streaming | 6 giờ |
| 6 | Giao diện — Next.js + Streamlit quickstart | 6 giờ |
| 7 | DevOps — Docker, CI/CD, deploy, logging | 6 giờ |
| 8 | Kiểm thử — Unit test, integration test, RAGAS | 4 giờ |
| 9 | Demo Day — 10 deliverables, checklist, tips | 2 giờ |
| 10 | Tài nguyên — Khóa học, docs, BMAD method | tham khảo |

📖 **Đọc online:** [phoenix.note.transformerlabs.ai/technical-book](https://phoenix.note.transformerlabs.ai/technical-book)

## 📋 10 Deliverables cho Demo Day

| # | Deliverable | File vị trí | Template có sẵn |
|---|-------------|-------------|:---:|
| 1 | Source Code | `src/` | ✅ |
| 2 | README.md | `README_boilerplate.md` → copy thành `README.md` | ✅ |
| 3 | Architecture Diagram | `docs/architecture_diagram.md` | ✅ |
| 4 | AI Logs | LangSmith (3 env vars) + Auto AI Usage Logging | ✅ |
| 5 | Live URL | Deploy lên Render/Vercel | ⚡ CI/CD sẵn |
| 6 | Video Demo | `presentation/` | 📝 |
| 7 | Pitch Deck | `presentation/` | 📝 |
| 8 | Development Journal | `JOURNAL.md` | ✅ |
| 9 | Worklog | `WORKLOG.md` | ✅ |
| 10 | Evaluation Evidence | `eval/` | 📝 |

| Layer | Technology | Port |
|-------|-----------|------|
| Frontend | Next.js 16 + React 19 | 3000 |
| Backend API | NestJS + TypeORM | 3005 |
| AI Service | FastAPI + sentence-transformers | 5000 |
| Database | PostgreSQL + pgvector | 5432 |
| LLM | OpenAI GPT-4o-mini (optional) | API |
| DevOps | Docker + GitHub Actions | — |
| Testing | Jest (backend) + pytest (AI) | — |

## 🛠 Tech Stack (template gốc)

## 📊 AI Usage Logging

Template đã tích hợp sẵn auto-logging hooks cho 6 AI tools:

| Tool | Cơ chế | Config |
|------|--------|--------|
| Claude Code | `.claude/settings.json` hooks | Tự động |
| Cursor | `.cursor/hooks.json` | Tự động |
| OpenAI Codex CLI | `.codex/hooks.json` | Tự động |
| Gemini CLI | `.gemini/settings.json` | Tự động |
| GitHub Copilot | `.github/hooks/hooks.json` | Tự động |
| Antigravity IDE | Pre-push scan transcript | Tự động trên `git push` |

Tất cả prompts và tool calls được log vào `.ai-log/session.jsonl` và tự động submit lên grading server mỗi khi `git push`.

**ChatGPT / web tools khác** — log thủ công:
```bash
bash scripts/_pyrun.sh scripts/log_manual.py --tool chatgpt --prompt "What you asked"
```

> ⚠️ Chạy `bash scripts/setup_hooks.sh` một lần sau khi clone để cài pre-push hook.

## 📖 Đọc Technical Guidebook

**Online (khuyến nghị):** [phoenix.note.transformerlabs.ai/technical-book](https://phoenix.note.transformerlabs.ai/technical-book)

Đăng nhập bằng GitHub (cùng account đã được BTC mời vào org `AI20K-Build-Cohort-2`)
→ chọn tab **Technical Book** ở sidebar trái → đọc 10 chương + topic sections,
có table of contents bên phải, hỗ trợ light/dark/cyberpunk theme.

**Offline:** mọi chương đều ở thư mục `docs/guide/` trong template này — mở bằng
bất kỳ markdown viewer/editor nào (VS Code, Obsidian, GitHub UI, …).

## 🔗 Liên kết

- 📖 **Technical Guidebook:** [phoenix.note.transformerlabs.ai/technical-book](https://phoenix.note.transformerlabs.ai/technical-book)
- 🏫 **AI20K Program:** VinUni AI20K Build Phase
- 👨‍🏫 **Mentor:** Đặng Hải Lộc

## 📄 License

MIT — Sử dụng tự do cho mục đích giáo dục.
