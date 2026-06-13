# Hướng dẫn làm việc với AI (AI Prompting & Coding Guidelines)

Tài liệu này giúp **bất kỳ AI nào** (Cursor, Claude, GPT, Gemini…) làm việc trên **reviewai-platform** nhanh, đúng kiến trúc và tiết kiệm token.

> Đọc kèm [README.md](./README.md) để nắm bản đồ dự án trước khi sửa code.

---

## 0. Bản chất dự án (đọc trước khi code)

**ReviewAI Tourism Intelligence Platform** — dashboard phân tích phản hồi du lịch (demo Resort Đà Nẵng).

| Tầng | Công nghệ | Ghi chú |
|------|-----------|---------|
| Framework | Next.js 16 App Router | `src/app/` |
| UI hiện tại | HTML Stitch + `HtmlPage` | **Tạm thời** — demo đủ ~30 trang |
| UI mục tiêu | React components + props | Học từ repo **Fronend** |
| Data | `types/` → `services/` → `app/api/` | Mock trước, API/DB sau |
| Style | Tailwind v4, font **Be Vietnam Pro** | `src/app/globals.css` + `src/styles/stitch-components.css` (import trong `layout.tsx`) |
| Path alias | `@/*` → `src/*` | |

**Hai luồng song song (quan trọng):**

1. **Luồng UI demo (hiện tại):** `src/content/*.ts` → `page.tsx` → `HtmlPage` (client, `dangerouslySetInnerHTML`)
2. **Luồng data chuẩn (Fronend):** `lib/mock-data*.ts` → `services/*.ts` → `app/api/` hoặc Server Component

Khi thêm tính năng mới: ưu tiên luồng **2**. Chỉ dùng luồng **1** nếu cần demo UI nhanh từ Stitch.

---

## 1. Prompt bắt đầu phiên chat (Khởi động ngữ cảnh)

*Sao chép khi bắt đầu chat mới:*

```text
Tôi đang phát triển "ReviewAI Tourism Intelligence Platform" (reviewai-platform).

Stack: Next.js 16 App Router, TypeScript, Tailwind CSS v4, font Be Vietnam Pro.

Cấu trúc chính (đọc README.md):
- src/app/ — routes (public | onboarding | (app) shell) + app/api/
- src/content/ — HTML Stitch export (demo UI, đang chuyển dần sang React)
- src/components/ — layout (AppSidebar, AppHeader), HtmlPage, AiChat*
- src/config/ — app-nav.ts (menu), routes.ts (manifest 34 trang)
- src/types/ + src/services/ + src/lib/mock-data*.ts — tầng dữ liệu (pattern Fronend)
- src/types/schema.ts — normalized entity/enum (ReviewRecord, IssueCluster, Recommendation…) cho backend handoff
- docs/ — API_CONTRACT.md, FRONTEND_PRD_ALIGNMENT.md, CLEANUP_BACKLOG.md (handoff backend)
- scripts/ — convert-pages, generate-next-pages, update-map

Layout app: src/app/(app)/layout.tsx bọc AppLayoutShell (sidebar + header + AiChatWidget).

Nhiệm vụ của bạn:
1. Chỉ ra CHÍNH XÁC file cần đọc/sửa trước khi làm.
2. Diff tối thiểu — không viết lại cả file nếu chỉ sửa vài dòng.
3. Tuân thủ types trong src/types/.
4. Không đổi nội dung menu/nav trừ khi tôi yêu cầu (xem src/config/app-nav.ts).
5. Sidebar: giữ hiệu ứng thu gọn/ghim/hover — xem src/components/layout/AppSidebar.tsx.
```

---

## 2. Prompt thêm / sửa tính năng

### 2a. Sửa giao diện trang demo (HTML Stitch)

```text
Tôi muốn sửa giao diện trang [tên, ví dụ: Dashboard] mà vẫn dùng HtmlPage.

Quy trình:
1. Đọc src/content/[id].ts (export html, title, layout).
2. Nếu sửa từ Stitch gốc: chạy npm run convert (cần folder stitch_reviewai_tourism_intelligence_platform).
3. Chỉ sửa HTML trong content hoặc globals.css / stitch-components.css nếu cần style chung.
   - **CSS Stitch:** import qua `src/app/layout.tsx` (`import '@/styles/stitch-components.css'`).
   - **Không** dùng `@import "../styles/stitch-components.css"` trong `globals.css` — Tailwind v4 resolve sai, gây lỗi build.
4. Không phá AppLayoutShell — layout "app" đã strip sidebar Stitch; shell do React đảm nhiệm.
5. HtmlPage xử lý click/link — xem src/lib/navigation.ts nếu thêm route mới.
```

### 2b. Thêm tính năng theo kiến trúc Fronend (khuyến nghị)

```text
Tôi muốn thêm: [mô tả, ví dụ: thẻ KPI mới trên Dashboard].

Quy trình:
1. Interface trong src/types/[domain].ts
2. Mock trong src/lib/mock-data.ts hoặc mock-data-extra.ts
3. Service src/services/[domain].ts — export async function getXxxData()
4. API (tuỳ chọn): src/app/api/[domain]/route.ts gọi service
5. Component React trong src/components/[domain]/
6. Page Server Component: src/app/(app)/.../page.tsx gọi service, truyền props
7. Cập nhật src/config/app-nav.ts + scripts/generate-next-pages.mjs nếu thêm route mới
```

### 2c. Thêm route / trang mới

```text
Thêm route mới: [path, ví dụ: /insights]

1. Thêm entry vào src/config/routes.ts (id, route, title, layout).
2. Tạo src/content/[id].ts HOẶC page React.
3. Chạy: npm run generate-pages
4. Kiểm tra layout: "public" | "onboarding" | "app" (app = có sidebar).
5. npm run build
```

---

## 3. Bản đồ file nhanh (AI tra cứu)

| Cần làm | File chính |
|---------|------------|
| Đổi menu / nhãn sidebar | `src/config/app-nav.ts` |
| Đổi breadcrumb header | `src/config/app-nav.ts` → `PAGE_TITLES` |
| Sidebar thu gọn / ghim | `src/components/layout/AppSidebar.tsx`, `sidebar-context.tsx` |
| Shell layout app | `src/app/(app)/layout.tsx`, `AppLayout.tsx` |
| HTML trang + navigation nội bộ | `src/components/HtmlPage.tsx`, `src/lib/navigation.ts` |
| Hero/public marketing pages | `src/content/landing.ts`, `src/content/audiences.ts`, `src/content/public-integrations.ts`, `src/app/globals.css` |
| Ảnh hero trang giới thiệu | `public/hero.png`, `src/content/landing.ts` |
| Danh sách route | `src/config/routes.ts` |
| Mock dashboard | `src/lib/mock-data.ts` |
| Mock reviews/alerts | `src/lib/mock-data-extra.ts` |
| Gọi data server-side | `src/services/*.ts` |
| Service normalized (analysis/import/issue/recommendation) | `src/services/analysis.ts`, `imports.ts`, `issues.ts`, `recommendations.ts` |
| Entity/enum normalized | `src/types/schema.ts` |
| Wizard import review | `src/components/import/ReviewImportWizard.tsx`, route `/reviews/import` |
| Contract API cho backend | `docs/API_CONTRACT.md` |
| Trạng thái PRD / cleanup backlog | `docs/FRONTEND_PRD_ALIGNMENT.md`, `docs/CLEANUP_BACKLOG.md` |
| API REST nội bộ | `src/app/api/*/route.ts` (normalized: `analysis`, `dashboard/issues`, `dashboard/trends`, `recommendations`, `reviews/import`) |
| Theme / font / CSS global | `src/app/globals.css` |
| Style từ Stitch | `src/styles/stitch-components.css` — import trong `src/app/layout.tsx` |
| Yêu cầu môi trường / cách chạy | `requirements.txt`, `package.json`, `README.md` |
| Kiểm tra setup trước dev/build | `scripts/verify-setup.mjs` (chạy tự động qua `predev` / `prebuild`) |
| Trợ lý AI chat | `src/components/ai/`, `src/lib/ai-assistant-mock.ts` |
| Regenerate page.tsx | `scripts/generate-next-pages.mjs` |

---

## 4. Quy tắc bắt buộc

1. **`'use client'`** cho: `HtmlPage`, layout shell, sidebar, bất kỳ component dùng hooks/router/DOM events.
2. **Link/navigation:** dùng `next/link` + `usePathname` / `useRouter` — **không** dùng react-router.
3. **Không** tạo lại thư mục `src/pages/` — Next.js nhầm Pages Router. Content nằm ở `src/content/`.
4. **Không** commit `.env`, secrets.
5. Giữ **tiếng Việt** trên UI (menu, label) trừ khi user yêu cầu khác.
6. Sửa sidebar: **chỉ hiệu ứng/layout** — không đổi danh sách menu trừ khi được yêu cầu.
7. Path alias: `@/components/...`, `@/lib/...`, `@/services/...`.
8. Trên Windows/PowerShell, nếu `npm` lỗi `npm.ps1 cannot be loaded because running scripts is disabled`, dùng `npm.cmd ...` hoặc `run-dev.cmd`; đây là lỗi Execution Policy, không phải lỗi dependency npm.
9. Trên Windows/PowerShell, **không** dùng `&&` để nối lệnh (`cd x && npm run dev` sẽ fail). Dùng `;` hoặc `run-dev.cmd`.
10. Dev server dùng `next dev --webpack` qua `npm run dev` để tránh Turbopack panic trên Windows; không đổi lại Turbopack nếu chưa kiểm tra kỹ.
11. Trang giới thiệu `/` dùng ảnh local `/hero.png` từ `public/hero.png`; không đổi lại sang URL ảnh ngoài nếu không có yêu cầu rõ ràng.
12. Nav public landing dùng: **Tính năng | Dành cho ai | Tích hợp | Demo**. Không thêm lại "Bảng giá" nếu không có yêu cầu rõ ràng.
13. Ba trang public marketing (`/`, `/danh-cho-ai`, `/tich-hop`) đang dùng chung các class hero cao cấp trong `globals.css`: `hero-premium-bg`, `hero-title`, `hero-insight`, `hero-copy`, `hero-cta-primary`, `hero-cta-secondary`, `dashboard-preview-frame`, `integration-preview-frame`.
14. **CSS Stitch:** luôn import `@/styles/stitch-components.css` trong `layout.tsx`. Không `@import` file này trong `globals.css`.
15. Sau khi sửa code, route, UI, hành vi click/form, cấu trúc thư mục hoặc quy tắc vận hành, luôn rà soát và cập nhật đồng bộ 3 file tài liệu nếu bị ảnh hưởng: `AI-INSTRUCTIONS.md`, `README.md`, `USER_INTERACTIONS_SPEC.md`. Nếu đổi entity/enum hoặc shape API normalized, cập nhật thêm `src/types/schema.ts`, `docs/API_CONTRACT.md` và `docs/CLEANUP_BACKLOG.md` trong cùng PR.
16. `requirements.txt` chỉ ghi yêu cầu môi trường cho người mới tải repo. Không thêm package Python vào file này nếu dự án vẫn là Next.js; dependency JavaScript phải nằm trong `package.json` / `package-lock.json`.

---

## 5. Prompt cập nhật tài liệu (sau khi đổi cấu trúc)

```text
Sau khi tạo/sửa/xóa file hoặc thư mục, hãy:
1. Chạy npm run update-map để cập nhật cây thư mục trong README.md.
2. Kiểm tra README.md và AI-INSTRUCTIONS.md còn khớp thực tế không.
3. Chạy npm run build — báo lỗi nếu fail.
4. Nếu đang ở Windows PowerShell và `npm` bị chặn, thay bằng `npm.cmd` cho các lệnh npm.
```

---

## 6. Prompt kiểm tra trước bàn giao

```text
Trước khi bàn giao:
1. npm run build — phải compile 100% thành công (verify-setup chạy tự động).
2. Xác nhận route mới không 404 (liệt kê path đã thêm/sửa).
3. Layout app: sidebar + header hiển thị đúng; public/onboarding không có sidebar.
4. Không import react-router-dom.
5. Không @import stitch-components.css trong globals.css — chỉ import trong layout.tsx.
6. Tóm tắt file đã đổi và lý do (1–2 câu/file).
7. Nếu đã bật dev server local để kiểm tra, tắt server sau khi xong hoặc báo rõ URL/server còn chạy.
```

---

## 7. Deploy & API (ngữ cảnh tương lai)

- Demo web: `npm run build` → deploy Vercel/Netlify (SPA rewrite không cần — App Router xử lý route).
- API cùng domain: thêm `src/app/api/.../route.ts`, client gọi `/api/...`.
- Khi có DB: **chỉ sửa `services/`** — giữ nguyên types và API route signature nếu có thể.

---

## 8. Quan hệ với repo Fronend

**Fronend** = mẫu kiến trúc (1 trang Dashboard React sạch).

**reviewai-platform** = sản phẩm demo đầy đủ (~30 trang) + đang migrate dần sang pattern Fronend.

Học Fronend: `types/`, `services/`, `lib/mock-data.ts`, Server Component + props.

**Không** merge repo — port pattern và component khi refactor từng trang.
