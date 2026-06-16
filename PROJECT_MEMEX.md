# ReviewAI Tourism Intelligence Platform & AI20K Agent - Project Memex

> Tài liệu này được tạo ra để lưu trữ tri thức dự án, cấu trúc thư mục và nhật ký cập nhật. Đọc tài liệu này trước mỗi phiên làm việc để nhanh chóng nắm bắt trạng thái và ngữ cảnh dự án.

---

## 1. Tổng quan dự án

Dự án là nền tảng phân tích phản hồi du lịch dành cho khách sạn/resort (demo Resort Đà Nẵng) tích hợp AI Agent, gồm 3 thành phần chính:
- **Backend API (NestJS + PostgreSQL)**: Quản lý đăng nhập (Auth JWT), tổ chức, khách sạn, platform, import review, chạy pipeline phân tích dữ liệu, sinh dashboard/trends, và cung cấp API hỏi đáp (Chat).
- **Backend AI (FastAPI + LangGraph)**: Xử lý logic AI Agent (sentiment, clustering, pii_guard, responder), tích hợp LLM và xây dựng chatbot AI Agent theo mô hình State Graph.
- **Frontend (Next.js 16)**: Giao diện người dùng sử dụng Next.js App Router, TypeScript, Tailwind CSS v4, và font Be Vietnam Pro. Hỗ trợ demo ~30 màn hình UI.

---

## 2. Bản đồ cấu trúc thư mục (Directory Structure)

### Toàn cảnh dự án (Root Workspace)
```text
C2-App-143/
├── src/                  # 🧠 Backend AI (FastAPI & LangGraph Agent)
│   ├── agents/           #    - Luồng AI Agent (graph, state, nodes, tools)
│   ├── api/              #    - REST API Endpoints
│   ├── models/           #    - Pydantic schemas (giao tiếp dữ liệu)
│   ├── services/         #    - Business logic & LLM services (sentiment, clustering, pii_guard, responder)
│   ├── utils/            #    - Tiện ích hỗ trợ (mock_data.py)
│   ├── config.py         #    - Cấu hình dự án (BaseSettings)
│   └── main.py           #    - Điểm khởi chạy ứng dụng FastAPI
├── backend/              # 🖥️ Backend API (NestJS & PostgreSQL)
│   ├── src/
│   │   ├── common/       #    - Decorators, filters, guards, interceptors dùng chung
│   │   ├── database/     #    - Cấu hình DB, entities TypeORM, migrations
│   │   ├── modules/      #    - Các module nghiệp vụ (auth, hotels, reviews, pipeline, chat, etc.)
│   │   └── main.ts       #    - Điểm khởi chạy ứng dụng NestJS (mặc định Port 3005)
│   ├── demo-data/        #    - Dữ liệu mẫu (reviews_sample.json, seed-demo-data.js, cleanup)
│   └── package.json      #    - Scripts chạy dev, seed, test của NestJS
├── frontend/             # 🌐 Frontend Next.js
│   ├── src/
│   │   ├── app/          #    - Next.js App Router (pages & API routes)
│   │   ├── components/   #    - Reusable UI Components
│   │   ├── content/      #    - HTML Stitch export (demo UI)
│   │   ├── config/       #    - App navigation & routes manifest
│   │   ├── services/     #    - Tầng fetch data (services)
│   │   ├── lib/          #    - Utilities & Mock data
│   │   └── types/        #    - TypeScript interfaces
│   └── styles/           #    - Styles từ Stitch & Global CSS
│   └── scripts/          #    - Scripts tự động hỗ trợ build & convert
├── tests/                # 🧪 Bộ kiểm thử Python (pytest suite)
├── scripts/              # 🪝 Tiện ích & AI Logging Hooks (setup pre-push hooks)
├── docs/                 # 📖 Tài liệu dự án (guidebook 10 chương & architecture)
├── Makefile              # 🛠 Lệnh tắt chạy dự án, lint, format, test (Python)
├── Dockerfile            # 🐳 Docker multi-stage build cho backend FastAPI
└── PROJECT_MEMEX.md      # 📝 File này (Nhật ký & Tri thức dự án)
```

---

## 3. Các thành phần chính & Tệp tin quan trọng

### 🧠 Backend AI (FastAPI + LangGraph)
- **`src/main.py`**: Điểm khởi chạy API. Đã bọc CORS Middleware, cấu hình lifespan, include router `/api/v1` và có endpoint `/health` kiểm tra trạng thái.
- **`src/config.py`**: Khai báo cấu hình dự án dùng `pydantic-settings` (đọc từ `.env`). Chứa config cho OpenAI API Key, Model Name (`gpt-4o-mini`), Database URL (`sqlite:///./data/app.db`), và vector store directory.
- **`src/api/routes.py`**: Định nghĩa route `/chat` (POST) gọi AI Agent và `/status` (GET) kiểm tra agent.
- **`src/agents/`**:
  - `state.py`: Định nghĩa `AgentState` (TypedDict) để luân chuyển dữ liệu giữa các node trong graph.
  - `graph.py`: Xây dựng cấu trúc StateGraph của LangGraph gồm node `analyze` và `respond` kèm conditional edge `should_continue`.
  - `nodes/example_node.py`: Chứa các hàm xử lý async cho từng node (`analyze_node`, `respond_node`).
  - `tools/example_tool.py`: Chứa các tool `@tool` mà agent có thể sử dụng (ví dụ: `search_knowledge`, `calculate` tính toán an toàn không dùng eval).
- **`src/utils/mock_data.py`**: Chứa 12 feedback kiểm thử đa ngôn ngữ, mô phỏng các lỗi lặp vận hành và dữ liệu cá nhân PII thực tế.
- **`src/services/ingestion.py`**: Tiền xử lý văn bản, chuẩn hóa Unicode NFC và tự động nhận diện ngôn ngữ (kết hợp Regex & LLM).
- **`src/services/pii_guard.py`**: Lớp bảo vệ `PIIGuardLayer` ẩn danh hóa PII (Tên khách -> `[NAME]`, Số phòng -> `[ROOM_NUM]`) kết hợp Regex và Named Entity Recognition của LLM (có fallback thủ công).
- **`src/services/sentiment_analyzer.py`**: Phân tích khía cạnh cảm xúc ABSA cho 8 khía cạnh cốt lõi sử dụng Pydantic Structured Output (có fallback mô phỏng theo từ khóa).
- **`src/services/error_clustering.py`**: Trích xuất lỗi vận hành, lấy Embeddings và gom cụm bằng thuật toán DBSCAN (có cơ chế fallback pure Python với Word-Hashing bằng `zlib.adler32` khi offline/không có API key), tính toán độ ưu tiên: Priority = Frequency * Impact.
- **`src/services/responder.py`**: Tự động sinh phản hồi với rào cản đền bù tài chính nghiêm ngặt (Financial Guardrails) qua màng lọc Regex và lớp Self-Correction.
- **`scripts/run_feedback_demo.py`**: Script chạy thử độc lập end-to-end trên Terminal để kiểm tra toàn bộ pipeline AI.

### 🖥️ Backend API (NestJS + PostgreSQL)
- **`backend/src/main.ts`**: Cấu hình khởi chạy port, prefix (`/api`), Swagger UI tại `/api/docs`, validation pipe và CORS.
- **`backend/src/modules/`**:
  - `auth/`: Đăng nhập bằng tài khoản Admin (`admin@ai20k.com`), cấp JWT token.
  - `uploads/` & `import-batches/`: Xử lý import review từ JSON body, file JSON hoặc file CSV.
  - `pipeline/`: Kích hoạt pipeline phân tích review: tạo job, dịch thuật, phân tích khía cạnh, gom cụm lỗi (issue cluster), tạo đề xuất cải thiện, tính toán xu hướng (trend metrics) và snapshot báo cáo.
  - `chat/`: Chat trợ lý thông minh dựa trên ngữ cảnh khách sạn, issue cluster và recommendations trong database.
  - `competitors/` & `competitor-comparisons/`: Tạo và so sánh với khách sạn đối thủ.
- **`backend/demo-data/`**: Chứa file 90 review demo (`reviews_sample.json` và `.csv`) cùng scripts seed tự động.

### 🌐 Frontend (Next.js 16 App Router)
- **`frontend/src/app/`**:
  - `(app)/`: Group route dùng chung sidebar (`AppLayoutShell`), chứa các trang phân tích như `dashboard`, `reviews`, `ai-analysis`, `recurring-issues`, `priorities`, `alerts`, `reports`, `settings`, `users`...
  - `api/`: Các API endpoints local (`alerts`, `dashboard`, `reviews`, `health`) để frontend gọi.
  - Các trang public: `login`, `register`, `forgot-password`, `reset-password`, `danh-cho-ai`, `tich-hop`, `/` (landing).
- **`frontend/src/components/`**:
  - `layout/`: Sidebar (`AppSidebar.tsx`), Header (`AppHeader.tsx`), Shell (`AppLayout.tsx`) xử lý đóng/mở/ghim sidebar.
  - `ai/`: Widget chat trợ lý AI (`AiChatWidget.tsx` & `AiChatPanel.tsx`).
  - `demo/`: Các dashboard workspace giả lập giao diện (`DashboardHome.tsx`, `ReviewWorkspace.tsx`...).
  - `HtmlPage.tsx` & `lib/navigation.ts`: Trình render HTML tĩnh convert từ thiết kế Stitch và quản lý định tuyến nội bộ.
- **`frontend/src/content/`**: Chứa code HTML và metadata cho 33 trang demo tĩnh để `HtmlPage` render.
- **`frontend/scripts/`**:
  - `verify-setup.mjs`: Tự động chạy trước khi dev/build để xác thực cấu trúc & import CSS.
  - `generate-next-pages.mjs`: Sinh tự động các file `page.tsx` dựa trên file manifest `src/config/routes.ts`.
  - `convert-pages.mjs`: Chuyển đổi file HTML từ Stitch sang Next.js content.

---

## 4. Quy tắc vận hành & Luồng dữ liệu

### 🔄 Luồng dữ liệu Frontend
Có **2 luồng song song**:
1. **Luồng UI demo (hiện tại)**: Dữ liệu từ `src/content/*.ts` truyền qua `page.tsx` và hiển thị bằng `HtmlPage` (dùng `dangerouslySetInnerHTML`). Xử lý điều hướng thông qua `src/lib/navigation.ts`.
2. **Luồng dữ liệu chuẩn (Frontend pattern)**:
   `lib/mock-data.ts` -> `services/*.ts` -> `app/api/*/route.ts` hoặc trực tiếp vào Server Component -> React props -> Component React.
   *Khi phát triển tính năng mới, ưu tiên thiết kế theo luồng chuẩn này.*

### ⚠️ Lưu ý CSS & Build
- CSS của Stitch được lưu ở `src/styles/stitch-components.css`. Phải import file này trong `src/app/layout.tsx`.
- **Tuyệt đối không** dùng `@import` file này trong `globals.css` vì Tailwind v4 sẽ resolve sai đường dẫn và gây lỗi build.

---

## 5. Hướng dẫn chạy dự án nhanh (Quick Commands)

> [!IMPORTANT]
> Để tránh xung đột cổng chạy, ta cấu hình **Backend AI (FastAPI) chạy ở Port 5000** và **Backend API (NestJS) chạy ở Port 3005**.

### 1. Backend AI (FastAPI Python)
Chạy trong thư mục gốc:
```bash
# Kích hoạt virtual env
source .venv/bin/activate

# Cấu hình Port 5000 để tránh tranh chấp với NestJS
uvicorn src.main:app --reload --port 5000

# Chạy script test pipeline AI offline (không cần DB/Postgres)
python scripts/run_feedback_demo.py

# Các lệnh tắt khác (Makefile)
make test
make lint
make format
```

### 2. Backend API (NestJS Node.js)
Yêu cầu đã cài đặt **PostgreSQL** và tạo Database trước (Ví dụ: `ai20k_193_review_intelligence`).
Chạy trong thư mục `backend/`:
```bash
# 1. Cài đặt thư viện
npm install

# 2. Cấu hình môi trường (Tạo file .env)
# Sao chép và cấu hình biến DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_DATABASE
# Mặc định APP_PORT=3005

# 3. Chạy dev server
npm run start:dev

# 4. Seed dữ liệu mẫu (Chạy ở Terminal khác sau khi server NestJS đã hoạt động)
npm run seed:demo

# 5. Dọn dẹp dữ liệu mẫu (khi cần xóa sạch data test)
npm run cleanup:demo
```
- **Swagger Docs**: `http://localhost:3005/api/docs`

### 3. Frontend (Next.js 16)
Chạy trong thư mục `frontend/`:
```bash
# 1. Cài đặt thư viện
npm install

# 2. Khởi chạy dev server (Dùng webpack dev server của Next)
npm run dev

# 3. Build sản phẩm để kiểm tra lỗi biên dịch
npm run build
```
- **Giao diện Web**: `http://localhost:3000`

---

## 6. Nhật ký cập nhật tri thức (Development Journal)

*Phần này lưu lại lịch sử thay đổi quan trọng của dự án sau mỗi bước thực hiện.*

| Ngày | Người thực hiện | Nội dung thay đổi | Kết quả & Bài học |
| :--- | :--- | :--- | :--- |
| 2026-06-13 | AI Agent | Đọc dự án, phân tích cấu trúc thư mục, khởi tạo file `PROJECT_MEMEX.md` | Hoàn thành bức tranh tổng quan cấu trúc Backend FastAPI + LangGraph và Frontend Next.js 16. |
| 2026-06-13 | AI Agent | Thiết kế và tích hợp hệ thống **Hotel Feedback AI System** vào `src/` | Tạo 6 module con (mock_data, ingestion, pii_guard, sentiment_analyzer, error_clustering, responder) cùng script chạy thử demo. Triển khai thuật toán băm từ khóa deterministic (Word-Hashing) dùng `zlib.adler32` để DBSCAN fallback chạy chính xác mà không cần API key hay thư viện C cồng kềnh. Kiểm thử thành công 100% trên Terminal. |
| 2026-06-14 | AI Agent | Giải quyết conflict `.gitignore` và merge nhánh `tuananh-dev` (NestJS backend API) | Đồng bộ thành công cấu trúc NestJS backend vào dự án. Cập nhật `PROJECT_MEMEX.md` bổ sung bản đồ thư mục, tệp tin quan trọng và hướng dẫn chạy NestJS backend song song với FastAPI AI và Next.js FE. Xử lý xung đột port 8000 giữa hai backend. |
| 2026-06-16 | AI Agent | Chuyển `review_embeddings` sang **pgvector** theo yêu cầu thiết kế chat AI | Đổi Docker sang `pgvector/pgvector:pg16`, cột `embedding vector(384)` + index HNSW cosine (bỏ JSONB). Thêm endpoint FastAPI `/api/v1/ai/embeddings` (MiniLM `paraphrase-multilingual-MiniLM-L12-v2`, 384d, có fallback). NestJS `ai-client.embedTexts()` + `review-embeddings.service` sinh/tìm KNN bằng `<=>` (raw SQL + npm `pgvector`). Chat gắn semantic retrieval. **Lưu ý môi trường:** PostgreSQL 18 native chiếm cổng 5432 — đã dừng (StartupType=Manual) để container pgvector dùng 5432; backend nối container (password `123456`, đồng bộ với `backend/.env.example`). Nghiệm thu: 90 review có vector(384), KNN search + chat relevantReviews hoạt động, smoke test 16/16 PASS. |
