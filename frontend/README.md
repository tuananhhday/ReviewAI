# ReviewAI - Tourism Intelligence Platform

Dashboard phân tích phản hồi du lịch dành cho khách sạn/resort (demo Resort Đà Nẵng). Dự án dùng **Next.js 16 App Router**, TypeScript, Tailwind CSS v4 — đủ ~30 màn hình demo + tầng data/API sẵn sàng mở rộng (pattern từ repo **Fronend**).

> **AI / Developer:** Đọc thêm [AI-INSTRUCTIONS.md](./AI-INSTRUCTIONS.md) trước khi sửa code.

---

## 📂 Cấu trúc thư mục dự án (Folder Structure)

```text
├── docs/
│   ├── API_CONTRACT.md
│   ├── CLEANUP_BACKLOG.md
│   └── FRONTEND_PRD_ALIGNMENT.md
├── public/
│   ├── brand-icons/
│   │   ├── agoda.ico
│   │   ├── bookingdotcom.svg
│   │   ├── google.svg
│   │   └── tripadvisor.svg
│   ├── resorts/
│   │   ├── amanoi.png
│   │   ├── banyan_tree.png
│   │   ├── capella.png
│   │   ├── intercontinental.png
│   │   ├── jw_marriott.png
│   │   ├── regent.png
│   │   └── six_senses.png
│   ├── favicon.svg
│   ├── hero.png
│   └── icons.svg
├── scripts/
│   ├── convert-pages.mjs
│   ├── extract-styles.mjs
│   ├── generate-next-pages.mjs
│   ├── test-backend-connection.mjs
│   ├── update-map.mjs
│   └── verify-setup.mjs
├── src/
│   ├── proxy.ts
│   ├── app/
│   │   ├── (app)/
│   │   │   ├── ai-analysis/
│   │   │   │   └── page.tsx
│   │   │   ├── ai-assistant/
│   │   │   │   └── page.tsx
│   │   │   ├── alerts/
│   │   │   │   └── page.tsx
│   │   │   ├── competitor/
│   │   │   │   └── page.tsx
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx
│   │   │   ├── integrations/
│   │   │   │   └── page.tsx
│   │   │   ├── priorities/
│   │   │   │   └── page.tsx
│   │   │   ├── recurring-issues/
│   │   │   │   └── page.tsx
│   │   │   ├── reports/
│   │   │   │   ├── bulk-delete/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── bulk-export/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── confirm-delete/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── delete-success/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── detail/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── export-pdf/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── reviews/
│   │   │   │   ├── import/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── reply/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── settings/
│   │   │   │   └── page.tsx
│   │   │   ├── trends/
│   │   │   │   └── page.tsx
│   │   │   ├── users/
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── loading.tsx
│   │   ├── api/
│   │   │   ├── alerts/
│   │   │   │   └── route.ts
│   │   │   ├── analysis/
│   │   │   │   ├── run/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── status/
│   │   │   │   │   └── [jobId]/
│   │   │   │   │       └── route.ts
│   │   │   │   └── route.ts
│   │   │   ├── dashboard/
│   │   │   │   ├── issues/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── trends/
│   │   │   │   │   └── route.ts
│   │   │   │   └── route.ts
│   │   │   ├── chat/
│   │   │   │   └── route.ts
│   │   │   ├── health/
│   │   │   │   └── route.ts
│   │   │   ├── recommendations/
│   │   │   │   └── route.ts
│   │   │   └── reviews/
│   │   │       ├── import/
│   │   │       │   └── route.ts
│   │   │       └── route.ts
│   │   ├── danh-cho-ai/
│   │   │   └── page.tsx
│   │   ├── demo/
│   │   │   └── page.tsx
│   │   ├── forgot-password/
│   │   │   ├── sent/
│   │   │   │   └── page.tsx
│   │   │   └── page.tsx
│   │   ├── login/
│   │   │   ├── google/
│   │   │   │   └── page.tsx
│   │   │   └── page.tsx
│   │   ├── onboarding/
│   │   │   ├── complete/
│   │   │   │   └── page.tsx
│   │   │   ├── configure/
│   │   │   │   └── page.tsx
│   │   │   └── connect/
│   │   │       └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   ├── reset-password/
│   │   │   └── page.tsx
│   │   ├── tich-hop/
│   │   │   └── page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── loading.tsx
│   │   ├── not-found.tsx
│   │   └── page.tsx
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── components/
│   │   ├── ai/
│   │   │   ├── AiAssistantWorkspace.tsx
│   │   │   ├── AiChatPanel.tsx
│   │   │   └── AiChatWidget.tsx
│   │   ├── demo/
│   │   │   ├── AdminWorkspace.tsx
│   │   │   ├── DashboardHome.tsx
│   │   │   ├── DemoCharts.tsx
│   │   │   ├── DemoPageHeader.tsx
│   │   │   ├── DemoViews.tsx
│   │   │   ├── IntegrationWorkspace.tsx
│   │   │   ├── IntelligenceWorkspace.tsx
│   │   │   ├── MarketWorkspace.tsx
│   │   │   ├── OperationsWorkspace.tsx
│   │   │   ├── ReportsWorkspace.tsx
│   │   │   └── ReviewWorkspace.tsx
│   │   ├── import/
│   │   │   └── ReviewImportWizard.tsx
│   │   ├── layout/
│   │   │   ├── AppHeader.tsx
│   │   │   ├── AppLayout.tsx
│   │   │   ├── AppSidebar.tsx
│   │   │   └── sidebar-context.tsx
│   │   ├── ui/
│   │   │   └── KineticDotsLoader.tsx
│   │   ├── AiAssistantView.tsx
│   │   └── HtmlPage.tsx
│   ├── config/
│   │   ├── app-nav.ts
│   │   └── routes.ts
│   ├── content/
│   │   ├── ai-analysis.ts
│   │   ├── alerts.ts
│   │   ├── audiences.ts
│   │   ├── competitor.ts
│   │   ├── dashboard.ts
│   │   ├── forgot-password-sent.ts
│   │   ├── forgot-password.ts
│   │   ├── integrations.ts
│   │   ├── landing.ts
│   │   ├── demo.ts
│   │   ├── login-google.ts
│   │   ├── login.ts
│   │   ├── onboarding-complete.ts
│   │   ├── onboarding-configure.ts
│   │   ├── onboarding-connect.ts
│   │   ├── priorities.ts
│   │   ├── public-integrations.ts
│   │   ├── recurring-issues.ts
│   │   ├── register.ts
│   │   ├── report-detail.ts
│   │   ├── reports-bulk-delete.ts
│   │   ├── reports-bulk-export.ts
│   │   ├── reports-confirm-delete.ts
│   │   ├── reports-delete-success.ts
│   │   ├── reports-export-pdf.ts
│   │   ├── reports.ts
│   │   ├── reset-password.ts
│   │   ├── review-reply.ts
│   │   ├── reviews.ts
│   │   ├── settings.ts
│   │   ├── trends.ts
│   │   ├── users-new.ts
│   │   └── users.ts
│   ├── lib/
│   │   ├── ai-assistant-mock.ts
│   │   ├── api.ts
│   │   ├── backend-api.ts
│   │   ├── demo-data.ts
│   │   ├── mock-data-extra.ts
│   │   ├── mock-data.ts
│   │   ├── navigation.ts
│   │   ├── route-utils.ts
│   │   └── utils.ts
│   ├── services/
│   │   ├── alerts.ts
│   │   ├── analysis.ts
│   │   ├── backend-adapters.ts
│   │   ├── chat.ts
│   │   ├── dashboard.ts
│   │   ├── data-source.ts
│   │   ├── imports.ts
│   │   ├── index.ts
│   │   ├── issues.ts
│   │   ├── recommendations.ts
│   │   ├── reviews.ts
│   │   └── trends.ts
│   ├── styles/
│   │   └── stitch-components.css
│   └── types/
│       ├── alerts.ts
│       ├── dashboard.ts
│       ├── index.ts
│       ├── reviews.ts
│       └── schema.ts
├── AI-INSTRUCTIONS.md
├── dev-server.err.log
├── dev-server.log
├── eslint.config.js
├── next-dev.err.log
├── next-dev.out.log
├── next-env.d.ts
├── next.config.mjs
├── package.json
├── postcss.config.mjs
├── README.md
├── requirements.txt
├── run-dev.cmd
├── tsconfig.json
├── tsconfig.tsbuildinfo
└── USER_INTERACTIONS_SPEC.md
```

---

## 🏗 Kiến trúc tổng quan

Dự án có **hai tầng** đang chạy song song:

| Tầng | Mục đích | Thư mục chính |
|------|----------|---------------|
| **UI demo** | Hiển thị nhanh từ thiết kế Stitch | `src/content/`, `HtmlPage` |
| **Data/API** | Backend-first proxy + mock fallback | `types/`, `services/`, `app/api/` |

### Layout 3 loại trang

| Layout | Route ví dụ | Shell |
|--------|-------------|-------|
| `public` | `/`, `/login`, `/login/google`, `/forgot-password`, `/forgot-password/sent`, `/reset-password`, `/register`, `/danh-cho-ai`, `/tich-hop`, `/demo` | HTML full-page (không sidebar) |
| `onboarding` | `/onboarding/*` | HTML full-page + progress |
| `app` | `/dashboard`, `/reviews`, … | `AppLayoutShell` (sidebar + header + chat AI) |

Route group `(app)` trong `src/app/(app)/` — mọi trang con dùng chung sidebar.

---

## 🔄 Luồng dữ liệu (Data Flow)

### Luồng chuẩn (Fronend pattern — mục tiêu)

```mermaid
graph TD
    Backend[NestJS backend :3005] -->|fetchBackend + JWT| Service[services/*.ts]
    Mock[lib/mock-data*.ts] -->|offline fallback| Service
    Service -->|getXxxData| API[app/api/*/route.ts]
    Service -->|getXxxData| Page[app/.../page.tsx Server Component]
    Page -->|props| UI[components/...]
```

1. Backend connector: `src/lib/backend-api.ts` logs in with `BACKEND_ADMIN_EMAIL` / `BACKEND_ADMIN_PASSWORD` and sends JWT requests to `BACKEND_API_URL`.
2. Service layer: `src/services/*.ts` maps backend responses through `src/services/backend-adapters.ts`.
3. API routes: `src/app/api/*/route.ts` return JSON plus `x-data-source: backend|mock`.
4. Mock data: `src/lib/mock-data*.ts` and `src/lib/demo-data.ts` stay as deterministic fallback for offline/dev cases.

### Luồng UI demo (hiện tại — nhiều trang)

```mermaid
graph LR
    Stitch[Stitch HTML] -->|convert| Content[src/content/*.ts]
    Content --> Page[app/**/page.tsx]
    Page --> HtmlPage[HtmlPage client]
    HtmlPage --> Nav[lib/navigation.ts]
```

---

## 🗺 Bản đồ route (35 trang)

| Route | ID | Layout |
|-------|-----|--------|
| `/` | landing | public |
| `/login` | login | public |
| `/login/google` | login-google | public |
| `/forgot-password` | forgot-password | public |
| `/forgot-password/sent` | forgot-password-sent | public |
| `/reset-password` | reset-password | public |
| `/register` | register | public |
| `/danh-cho-ai` | audiences | public |
| `/tich-hop` | public-integrations | public |
| `/demo` | demo | public |
| `/onboarding/connect` | onboarding-connect | onboarding |
| `/onboarding/configure` | onboarding-configure | onboarding |
| `/onboarding/complete` | onboarding-complete | onboarding |
| `/dashboard` | dashboard | app |
| `/reviews` | reviews | app |
| `/reviews/import` | reviews-import | app |
| `/reviews/reply` | review-reply | app |
| `/ai-analysis` | ai-analysis | app |
| `/ai-assistant` | ai-assistant | app |
| `/recurring-issues` | recurring-issues | app |
| `/priorities` | priorities | app |
| `/trends` | trends | app |
| `/competitor` | competitor | app |
| `/alerts` | alerts | app |
| `/integrations` | integrations | app |
| `/users` | users | app |
| `/users/new` | users-new | app |
| `/settings` | settings | app |
| `/reports` | reports | app |
| `/reports/detail` | report-detail | app |
| `/reports/bulk-delete` | reports-bulk-delete | app |
| `/reports/bulk-export` | reports-bulk-export | app |
| `/reports/confirm-delete` | reports-confirm-delete | app |
| `/reports/delete-success` | reports-delete-success | app |
| `/reports/export-pdf` | reports-export-pdf | app |

Manifest đầy đủ: `src/config/routes.ts` · Menu sidebar: `src/config/app-nav.ts`

---

## 🔌 API nội bộ

Contract đầy đủ (request/response shape) ở [`docs/API_CONTRACT.md`](./docs/API_CONTRACT.md).

**Endpoint normalized (luồng chuẩn — backend nên implement theo nhóm này):**

| Endpoint | Service | Mô tả |
|----------|---------|-------|
| `GET /api/reviews/import` | `getImportBatchesData()` | Backend import batches first, mock fallback |
| `POST /api/reviews/import` | `createReviewImport()` | Real JSON/CSV import + optional backend pipeline summary |
| `GET /api/analysis` | `getAnalysisOverviewData()` | Backend jobs, model runs, prompt versions first |
| `POST /api/analysis/run` | `runAnalysisJob()` | Run backend pipeline first, trả pipeline summary gồm mode FastAPI/fallback và từng bước xử lý |
| `GET /api/analysis/status/[jobId]` | `getAnalysisStatus()` | Status for one job |
| `GET /api/dashboard/issues` | `getIssuesData()` | Backend issue clusters + review evidence first |
| `GET /api/dashboard/trends` | `getTrendMetricsData()` | Backend trend metrics/dashboard trends first |
| `GET /api/recommendations` | `getRecommendationsData()` | Backend recommendations first |
| `POST /api/chat` | `askAssistant()` | Backend hotel chat first, kèm evidence từ pgvector nếu có embedding, mock fallback |

## Trợ lý AI workspace

Route `/ai-assistant` dùng `src/components/ai/AiAssistantWorkspace.tsx` thay cho khung chat full-page cũ. Workspace gồm sidebar lịch sử hội thoại lưu bằng `localStorage`, vùng chat chính, composer nhiều dòng, quick prompts, stop/retry/report và panel ngữ cảnh bên phải để hiển thị confidence, topic, action link, evidence text và `evidenceReviews` từ semantic search khi backend trả dữ liệu.

Floating widget trên các route app khác vẫn dùng `AiChatPanel.tsx` để giữ trải nghiệm gọn ở góc màn hình. Cả workspace và widget đều gửi câu hỏi qua `POST /api/chat`, đọc `x-data-source` để phân biệt backend/mock, rồi render metadata trả về từ `askAssistant()`.

**Endpoint legacy (view-model demo — không dùng làm contract backend):**

| Endpoint | Service | Mô tả |
|----------|---------|-------|
| `GET /api/health` | — | Health check |
| `GET /api/dashboard` | `getDashboardData()` | Backend hotel dashboard mapped to current view model |
| `GET /api/reviews` | `getReviewsData()` | Backend review records mapped to current view model |
| `GET /api/alerts` | `getAlertsData()` | Cảnh báo mock |

---

## 🚀 Hướng dẫn khởi chạy

Yêu cầu môi trường được ghi trong `requirements.txt`. Lưu ý: đây là dự án **Node.js / Next.js**, không phải Python, nên không dùng `pip install -r requirements.txt`. Dependency cài thật nằm trong `package.json` và `package-lock.json`.

```bash
cd frontend
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) · Dashboard: [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

### Ket noi NestJS backend local

Chay backend o port `3005`, seed demo data, roi tao `frontend/.env.local`:

```env
BACKEND_API_URL=http://localhost:3005
BACKEND_API_TIMEOUT_MS=2500
BACKEND_PIPELINE_TIMEOUT_MS=180000
BACKEND_DEMO_HOTEL_ID=1
BACKEND_ADMIN_EMAIL=admin@ai20k.com
BACKEND_ADMIN_PASSWORD=123456
# Optional fallback when platform names cannot be resolved from backend platforms.
BACKEND_DEMO_PLATFORM_ID=1
```

Sau khi backend va frontend dang chay:

```powershell
$env:EXPECT_SOURCE="backend"
npm.cmd run smoke
```

Smoke test kiem tra login backend truc tiep, cac proxy route co `x-data-source`, va cac page core render 200.

### Windows / PowerShell

Nếu PowerShell báo `npm.ps1 cannot be loaded because running scripts is disabled`, dùng một trong hai cách:

```powershell
npm.cmd run dev
```

Hoặc chạy trực tiếp:

```powershell
.\run-dev.cmd
```

**Lưu ý PowerShell:** Không dùng `&&` để nối lệnh (PowerShell cũ không hỗ trợ). Dùng `;` hoặc `run-dev.cmd`:

```powershell
# Sai — có thể báo "The token '&&' is not a valid statement separator"
cd frontend && npm run dev

# Đúng
Set-Location frontend; npm.cmd run dev
# hoặc
.\run-dev.cmd
```

Trang giới thiệu `/` dùng ảnh local `public/hero.png` qua đường dẫn `/hero.png` để tránh chậm hoặc lỗi tải ảnh từ nguồn ngoài.

Nav public hiện tại là **Tính năng | Dành cho ai | Tích hợp | Demo**. Bốn trang public marketing `/`, `/danh-cho-ai`, `/tich-hop`, `/demo` dùng chung style hero cao cấp trong `src/app/globals.css` (`hero-premium-bg`, `hero-title`, `hero-insight`, `hero-cta-*`, reveal animation). Trang `/demo` dùng `src/content/demo.ts`, có khung video/ảnh giao diện placeholder để thay bằng ảnh thật sau khi chụp.

Production:

```bash
npm run build
npm start
```

---

## ⚠️ Xử lý lỗi thường gặp

| Triệu chứng | Nguyên nhân | Cách sửa |
|-------------|-------------|----------|
| `Can't resolve '../styles/stitch-components.css'` khi `npm run dev` | `@import` CSS trong `globals.css` — Tailwind v4 resolve sai từ thư mục gốc dự án | Giữ import trong `src/app/layout.tsx`: `import '@/styles/stitch-components.css'`. **Không** `@import` trong `globals.css`. |
| `predev` / `prebuild` báo verify-setup fail | Thiếu file hoặc import CSS sai | Chạy `npm run extract-styles` (cần folder Stitch) hoặc sửa theo thông báo script. |
| PowerShell: `The token '&&' is not a valid statement separator` | PowerShell cũ không hỗ trợ `&&` | Dùng `;` hoặc `.\run-dev.cmd`. |
| PowerShell: `npm.ps1 cannot be loaded` | Execution Policy chặn script | Dùng `npm.cmd run dev` hoặc `.\run-dev.cmd`. |

Script `scripts/verify-setup.mjs` tự chạy trước `dev` và `build` để phát hiện các lỗi trên sớm.

---

## 🛠 Hướng dẫn mở rộng

### Cap nhat data/backend mapping

Sua `src/services/*.ts` va `src/services/backend-adapters.ts` khi backend doi field name. **Khong** sua truc tiep trong `content/*.ts`.

Mock data trong `src/lib/mock-data*.ts` va `src/lib/demo-data.ts` chi la fallback/offline compatibility.

### Thêm trang mới

1. Thêm vào `src/config/routes.ts`
2. Tạo `src/content/[id].ts` hoặc component React
3. `npm run generate-pages`
4. `npm run build`

### Cập nhật UI từ Stitch

```bash
npm run convert
```

*(Cần folder `stitch_reviewai_tourism_intelligence_platform` ở thư mục cha.)*

### Cập nhật sơ đồ thư mục README

```bash
npm run update-map
```

---

## 📜 Scripts npm

| Lệnh | Mô tả |
|------|-------|
| `npm run dev` | Next.js dev server (:3000) bằng Webpack — tự chạy verify-setup trước |
| `npm.cmd run dev` | Chạy dev server bằng Webpack trên Windows khi PowerShell chặn `npm.ps1` |
| `run-dev.cmd` | Shortcut Windows để vào đúng thư mục và chạy dev server |
| `npm run build` | Production build — tự chạy verify-setup trước |
| `npm start` | Chạy bản build |
| `npm run smoke` | Smoke test backend direct + frontend proxy routes + core pages |
| `npm run generate-pages` | Tạo `page.tsx` từ `config/routes.ts` |
| `npm run convert` | Stitch HTML → `src/content/` |
| `npm run update-map` | Cập nhật cây thư mục trong README |

---

## 🔗 Tài liệu liên quan

- [AI-INSTRUCTIONS.md](./AI-INSTRUCTIONS.md) — prompt mẫu & quy tắc cho AI
- [USER_INTERACTIONS_SPEC.md](./USER_INTERACTIONS_SPEC.md) — spec hành vi UI/UX, source of truth cho test
- [docs/API_CONTRACT.md](./docs/API_CONTRACT.md) — contract endpoint/request/response cho backend
- [docs/FRONTEND_PRD_ALIGNMENT.md](./docs/FRONTEND_PRD_ALIGNMENT.md) — trạng thái frontend so với PRD/schema
- [docs/CLEANUP_BACKLOG.md](./docs/CLEANUP_BACKLOG.md) — file legacy/demo cần dọn sau
- [`src/types/schema.ts`](./src/types/schema.ts) — normalized entity & enum của ReviewAI
- [../docs/PROJECT_STRUCTURE.md](../docs/PROJECT_STRUCTURE.md), [../docs/BACKEND_BUILD_PLAN.md](../docs/BACKEND_BUILD_PLAN.md) — cấu trúc repo & kế hoạch backend
- Repo **Fronend** — mẫu kiến trúc Dashboard React + shadcn (1 trang)
