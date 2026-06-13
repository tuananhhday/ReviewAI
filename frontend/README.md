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
│   ├── update-map.mjs
│   └── verify-setup.mjs
├── src/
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
│   │   │   └── layout.tsx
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
│   │   ├── not-found.tsx
│   │   └── page.tsx
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── components/
│   │   ├── ai/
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
│   │   ├── demo-data.ts
│   │   ├── mock-data-extra.ts
│   │   ├── mock-data.ts
│   │   ├── navigation.ts
│   │   ├── route-utils.ts
│   │   └── utils.ts
│   ├── services/
│   │   ├── alerts.ts
│   │   ├── analysis.ts
│   │   ├── dashboard.ts
│   │   ├── imports.ts
│   │   ├── index.ts
│   │   ├── issues.ts
│   │   ├── recommendations.ts
│   │   └── reviews.ts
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
| **Data/API** | Chuẩn lâu dài (mock → DB/API) | `types/`, `services/`, `app/api/` |

### Layout 3 loại trang

| Layout | Route ví dụ | Shell |
|--------|-------------|-------|
| `public` | `/`, `/login`, `/login/google`, `/forgot-password`, `/forgot-password/sent`, `/reset-password`, `/register`, `/danh-cho-ai`, `/tich-hop` | HTML full-page (không sidebar) |
| `onboarding` | `/onboarding/*` | HTML full-page + progress |
| `app` | `/dashboard`, `/reviews`, … | `AppLayoutShell` (sidebar + header + chat AI) |

Route group `(app)` trong `src/app/(app)/` — mọi trang con dùng chung sidebar.

---

## 🔄 Luồng dữ liệu (Data Flow)

### Luồng chuẩn (Fronend pattern — mục tiêu)

```mermaid
graph TD
    Mock[lib/mock-data*.ts] -->|mock| Service[services/*.ts]
    Service -->|getXxxData| API[app/api/*/route.ts]
    Service -->|getXxxData| Page[app/.../page.tsx Server Component]
    Page -->|props| UI[components/...]
```

1. Dữ liệu thô: `src/lib/mock-data.ts`, `mock-data-extra.ts`
2. Service: `src/services/*.ts` — sau này thay mock bằng DB/fetch
3. API cùng domain: `src/app/api/dashboard|reviews|alerts/route.ts`
4. Page: gọi service hoặc render component React

### Luồng UI demo (hiện tại — nhiều trang)

```mermaid
graph LR
    Stitch[Stitch HTML] -->|convert| Content[src/content/*.ts]
    Content --> Page[app/**/page.tsx]
    Page --> HtmlPage[HtmlPage client]
    HtmlPage --> Nav[lib/navigation.ts]
```

---

## 🗺 Bản đồ route (34 trang)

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
| `GET /api/reviews/import` | `getImportBatchesData()` | Danh sách import batch |
| `POST /api/reviews/import` | `createReviewImport()` | Tạo import batch + queue analysis job |
| `GET /api/analysis` | `getAnalysisOverviewData()` | Job, model run, prompt version |
| `POST /api/analysis/run` | `runAnalysisJob()` | Chạy/retry analysis job |
| `GET /api/analysis/status/[jobId]` | `getAnalysisStatus()` | Trạng thái 1 job |
| `GET /api/dashboard/issues` | `getIssuesData()` | Issue cluster + aspect + review evidence |
| `GET /api/dashboard/trends` | — | Trend metrics normalized |
| `GET /api/recommendations` | `getRecommendationsData()` | Recommendation + issue/insight context |

**Endpoint legacy (view-model demo — không dùng làm contract backend):**

| Endpoint | Service | Mô tả |
|----------|---------|-------|
| `GET /api/health` | — | Health check |
| `GET /api/dashboard` | `getDashboardData()` | Metrics, sentiment, issues… |
| `GET /api/reviews` | `getReviewsData()` | Danh sách review mock |
| `GET /api/alerts` | `getAlertsData()` | Cảnh báo mock |

---

## 🚀 Hướng dẫn khởi chạy

Yêu cầu môi trường được ghi trong `requirements.txt`. Lưu ý: đây là dự án **Node.js / Next.js**, không phải Python, nên không dùng `pip install -r requirements.txt`. Dependency cài thật nằm trong `package.json` và `package-lock.json`.

```bash
cd reviewai-platform
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) · Dashboard: [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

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
cd reviewai-platform && npm run dev

# Đúng
Set-Location reviewai-platform; npm.cmd run dev
# hoặc
.\run-dev.cmd
```

Trang giới thiệu `/` dùng ảnh local `public/hero.png` qua đường dẫn `/hero.png` để tránh chậm hoặc lỗi tải ảnh từ nguồn ngoài.

Nav public hiện tại là **Tính năng | Dành cho ai | Tích hợp | Demo**. Ba trang public marketing `/`, `/danh-cho-ai`, `/tich-hop` dùng chung style hero cao cấp trong `src/app/globals.css` (`hero-premium-bg`, `hero-title`, `hero-insight`, `hero-cta-*`, `dashboard-preview-frame`, `integration-preview-frame`).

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

### Đổi dữ liệu dashboard (mock)

Sửa `src/lib/mock-data.ts` — types tại `src/types/dashboard.ts`.

### Kết nối API/DB thật

Sửa `src/services/dashboard.ts` (và tương tự reviews, alerts) — thay mock bằng `fetch` hoặc query DB. **Không** sửa trực tiếp trong `content/*.ts`.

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
