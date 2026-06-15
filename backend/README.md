# AI20K-193 Review Intelligence Backend

Backend này là API NestJS cho hệ thống phân tích đánh giá khách sạn đa nền tảng. API xử lý đăng ký/đăng nhập, quản lý tổ chức, khách sạn, nền tảng review, import dữ liệu review, chạy pipeline phân tích, tạo dashboard, issue, recommendation, insight, báo cáo, competitor comparison và chat hỏi đáp theo dữ liệu khách sạn.

Backend chạy ở port `3005`. FastAPI AI service (embedding + phân tích review) chạy ở port **`5000`** — NestJS gọi qua `AI_SERVICE_URL`.

> Xem thêm checklist onboarding đầy đủ: [`docs/PROJECT_STRUCTURE.md`](../docs/PROJECT_STRUCTURE.md#checklist-onboarding--người-clonepull-cần-làm-gì)

## Mục Lục

- [Tổng quan](#tổng-quan)
- [Công nghệ](#công-nghệ)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Cấu hình môi trường](#cấu-hình-môi-trường)
- [Cài đặt database PostgreSQL](#cài-đặt-database-postgresql)
- [Cài đặt và chạy backend](#cài-đặt-và-chạy-backend)
- [Xác thực](#xác-thực)
- [Danh sách API](#danh-sách-api)
- [Luồng demo nhanh](#luồng-demo-nhanh)
- [Demo data](#demo-data)
- [Kiểm thử](#kiểm-thử)
- [Lưu ý vận hành](#lưu-ý-vận-hành)

## Tổng Quan

Backend hiện hỗ trợ luồng MVP chính:

1. Đăng nhập bằng JWT.
2. Tạo tổ chức khách sạn.
3. Tạo khách sạn thuộc tổ chức.
4. Tạo nền tảng review như Google Maps, Booking, Tripadvisor.
5. Import review bằng JSON hoặc CSV.
6. Chạy pipeline phân tích review cho một khách sạn.
7. Xem dashboard tổng quan, trend theo ngày, issue, recommendation, insight và report.
8. Chat hỏi đáp theo dữ liệu đã phân tích của khách sạn.
9. Tạo competitor hotel và benchmark đơn giản.
10. Ghi nhận import batch, analysis job, model run, prompt version và audit log.

API base URL:

```text
http://localhost:3005/api
```

Swagger/OpenAPI:

```text
http://localhost:3005/api/docs
```

Health check:

```http
GET /api/health
```

## Công Nghệ

- NestJS 11
- TypeScript
- PostgreSQL + **pgvector** (`vector(384)` cho semantic search)
- TypeORM
- FastAPI AI client (`ai-client` module → port 5000)
- JWT authentication
- Swagger/OpenAPI
- Jest
- Multer upload file
- CSV parser

## Cấu Trúc Thư Mục

```text
backend/
  database/
    01_schema_postgresql.sql      # Schema PostgreSQL để người clone repo import DB
  demo-data/
    reviews_sample.json           # 90 review demo dạng JSON
    reviews_sample.csv            # 90 review demo dạng CSV
    seed-demo-data.js             # Script tạo data demo và gọi thử flow API
    cleanup-demo-data.js          # Script dọn data demo/test
    README_DEMO.md                # Hướng dẫn riêng cho demo data
  src/
    common/                       # Guard, decorator dùng chung
    database/entities/            # Entity TypeORM khớp schema PostgreSQL
    modules/                      # Các module nghiệp vụ
    app.controller.ts             # Root API và health check
    app.module.ts                 # Module chính, cấu hình TypeORM
    main.ts                       # Bootstrap NestJS, Swagger, CORS, ValidationPipe
  test/                           # E2E tests
  .env.example                    # Mẫu env để người clone repo copy ra .env
  package.json                    # Scripts và dependencies
```

## Cấu Hình Môi Trường

Tạo file `.env` trong thư mục `backend/`. Có thể copy từ `.env.example`:

```powershell
copy .env.example .env
```

Nội dung mẫu:

```env
APP_PORT=3005
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=123456
DB_DATABASE=ai20k_193_review_intelligence

JWT_SECRET=change_me_for_local_development
JWT_EXPIRES_IN=7d

UPLOAD_DIR=uploads

AI_SERVICE_URL=http://localhost:5000
```

Ý nghĩa các biến chính:

| Biến | Ý nghĩa |
| --- | --- |
| `APP_PORT` | Port chạy NestJS backend. Mặc định của project là `3005`. |
| `DB_HOST` | Host PostgreSQL. Local thường là `localhost`. |
| `DB_PORT` | Port PostgreSQL. Mặc định là `5432`. |
| `DB_USERNAME` | Username PostgreSQL. |
| `DB_PASSWORD` | Password PostgreSQL. Chuẩn team: **`123456`**. |
| `DB_DATABASE` | Tên database backend sẽ kết nối. |
| `JWT_SECRET` | Secret dùng ký JWT token. Nên đổi khi deploy thật. |
| `UPLOAD_DIR` | Thư mục lưu file upload tạm. |
| `AI_SERVICE_URL` | URL FastAPI AI service. Local: `http://localhost:5000`. **Bắt buộc** cho pipeline phân tích và embedding. |

File `.env` thật đã được ignore, không nên commit secret lên Git.

## Cài Đặt Database PostgreSQL (pgvector)

Backend đang dùng:

```ts
synchronize: false
```

Nghĩa là TypeORM không tự tạo bảng. Người tải repo về phải tạo database và import schema trước khi chạy API.

Schema có extension **pgvector** và bảng `review_embeddings.embedding vector(384)`:

```text
backend/database/01_schema_postgresql.sql
```

### Cách khuyến nghị: Docker pgvector (team)

Từ thư mục root repo:

```powershell
# Bật Docker Desktop trước
docker compose -f docker-compose.dev.yml up -d

# Import schema (lần đầu hoặc DB trống)
Get-Content backend\database\01_schema_postgresql.sql -Raw |
  docker exec -i c2_app_143_postgres psql -U postgres -d ai20k_193_review_intelligence
```

Image: `pgvector/pgvector:pg16`, password: **`123456`**, port: **`5432`**.

**Lưu ý Windows:** Nếu đã cài PostgreSQL native và service chiếm cổng `5432`, dừng service đó hoặc đổi port trong `docker-compose.dev.yml` + `backend/.env`.

### Cách 1: Dùng psql (PostgreSQL local/pgvector tự cài)

Chạy trong thư mục `backend/`:

```powershell
createdb -U postgres ai20k_193_review_intelligence
psql -U postgres -d ai20k_193_review_intelligence -f database/01_schema_postgresql.sql
```

Nếu database đã tồn tại, chỉ cần chạy lệnh import schema:

```powershell
psql -U postgres -d ai20k_193_review_intelligence -f database/01_schema_postgresql.sql
```

### Cách 2: Dùng pgAdmin

1. Mở pgAdmin.
2. Tạo database tên `ai20k_193_review_intelligence`.
3. Chọn database vừa tạo.
4. Mở Query Tool.
5. Mở file `backend/database/01_schema_postgresql.sql`.
6. Chạy toàn bộ file SQL.

### Thông tin kết nối local đã kiểm tra

```text
Host: localhost
Port: 5432
User: postgres
Database: ai20k_193_review_intelligence
```

Host: localhost
Port: 5432
User: postgres
Password: 123456
Database: ai20k_193_review_intelligence
```

## FastAPI AI Service (bắt buộc cho pipeline + embedding)

NestJS gọi FastAPI qua `AI_SERVICE_URL`. Cần chạy **trước** khi seed demo hoặc chạy pipeline.

```powershell
# Từ thư mục root repo
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn src.main:app --reload --host 127.0.0.1 --port 5000
```

Endpoints chính:

| Endpoint | Mục đích |
| --- | --- |
| `GET /health` | Health check |
| `POST /api/v1/ai/embeddings` | Sinh vector 384d (MiniLM) cho pgvector |
| `POST /api/v1/ai/analyze-review-batch` | Phân tích review (ABSA, clustering, responder) |

Lần đầu gọi `/ai/embeddings` sẽ tải model `paraphrase-multilingual-MiniLM-L12-v2` (~470MB).

## Cài Đặt Và Chạy Backend

Đi vào thư mục backend:

```powershell
cd F:\BuildPhase\C2-App-143\backend
```

Cài dependency:

```powershell
npm install
```

Build:

```powershell
npm.cmd run build
```

Chạy dev mode:

```powershell
npm.cmd run start:dev
```

Chạy production build:

```powershell
npm.cmd run build
npm.cmd run start:prod
```

Sau khi chạy thành công:

```text
API:     http://localhost:3005/api
Swagger: http://localhost:3005/api/docs
Health:  http://localhost:3005/api/health
```

Trên Windows PowerShell, nếu `npm run ...` bị lỗi execution policy với `npm.ps1`, dùng `npm.cmd run ...`.

## Xác Thực

Một số route nghiệp vụ cần JWT token. Luồng dùng token:

1. Login bằng email/password.
2. Lấy `accessToken` trong response.
3. Gửi token ở header:

```http
Authorization: Bearer <accessToken>
```

Tài khoản demo thường dùng:

```json
{
  "email": "admin@ai20k.com",
  "password": "123456"
}
```

Login:

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@ai20k.com",
  "password": "123456"
}
```

Kiểm tra user hiện tại:

```http
GET /api/auth/me
Authorization: Bearer <accessToken>
```

## Danh Sách API

Tất cả endpoint bên dưới đều có prefix `/api`.

### Root Và Health

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `GET` | `/api` | Kiểm tra thông tin cơ bản của backend. |
| `GET` | `/api/health` | Kiểm tra backend còn sống. |
| `GET` | `/api/docs` | Swagger UI. |

### Auth

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Đăng ký user mới. |
| `POST` | `/api/auth/login` | Đăng nhập và trả JWT token. |
| `GET` | `/api/auth/me` | Lấy thông tin user hiện tại. |

### Users

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/users` | Tạo user. |
| `GET` | `/api/users` | Lấy danh sách user. |
| `GET` | `/api/users/:id` | Lấy chi tiết user. |
| `PATCH` | `/api/users/:id` | Cập nhật user. |
| `DELETE` | `/api/users/:id` | Xóa user. |

### Organizations

Organization là tổ chức/chủ sở hữu hệ thống khách sạn.

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/organizations` | Tạo tổ chức. |
| `GET` | `/api/organizations` | Lấy danh sách tổ chức. |
| `GET` | `/api/organizations/:id` | Lấy chi tiết tổ chức. |
| `PATCH` | `/api/organizations/:id` | Cập nhật tổ chức. |
| `DELETE` | `/api/organizations/:id` | Xóa tổ chức. |

Ví dụ tạo organization:

```json
{
  "name": "AI20K Demo Hotel Group",
  "plan": "pro"
}
```

### Hotels

Hotel là đối tượng trung tâm cho review, pipeline, dashboard, issue và chat.

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/hotels` | Tạo khách sạn. |
| `GET` | `/api/hotels` | Lấy danh sách khách sạn. |
| `GET` | `/api/hotels/:id` | Lấy chi tiết khách sạn. |
| `PATCH` | `/api/hotels/:id` | Cập nhật khách sạn. |
| `DELETE` | `/api/hotels/:id` | Xóa khách sạn. |

Ví dụ tạo hotel:

```json
{
  "organizationId": 1,
  "name": "AI20K Seaside Demo Hotel",
  "city": "Da Nang",
  "country": "Vietnam",
  "starRating": 4,
  "description": "Khach san demo dung cho MVP review intelligence"
}
```

### Platforms

Platform là nguồn review như Google Maps, Booking, Tripadvisor.

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/platforms` | Tạo platform. |
| `GET` | `/api/platforms` | Lấy danh sách platform. |
| `GET` | `/api/platforms/:id` | Lấy chi tiết platform. |
| `PATCH` | `/api/platforms/:id` | Cập nhật platform. |
| `DELETE` | `/api/platforms/:id` | Xóa platform. |

Ví dụ tạo platform:

```json
{
  "name": "Google Maps Demo",
  "type": "google_maps"
}
```

### Uploads Và Import Batches

Module uploads dùng để import review vào hệ thống.

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/uploads/reviews/json-body` | Import review bằng JSON array trong request body. |
| `POST` | `/api/uploads/reviews/json-file` | Import review từ file JSON. |
| `POST` | `/api/uploads/reviews/csv-file` | Import review từ file CSV. |

Các field chính của một review:

```json
{
  "hotelId": 1,
  "platformId": 1,
  "externalReviewId": "mvp-demo-001",
  "authorName": "Nguyen Minh Anh",
  "originalRating": 4.6,
  "normalizedRating": 9.2,
  "reviewTitle": "Ky nghi hai long",
  "reviewText": "Phong sach, view bien dep, nhan vien than thien.",
  "language": "vi",
  "travelerType": "couple",
  "roomType": "Deluxe Ocean View",
  "stayDate": "2026-03-01",
  "reviewDate": "2026-03-02",
  "sourceUrl": "https://demo.local/reviews/mvp-demo-001",
  "rawPayload": {
    "source": "demo"
  }
}
```

Import batch APIs:

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `GET` | `/api/import-batches` | Lấy danh sách batch import. |
| `GET` | `/api/import-batches/hotels/:hotelId` | Lấy batch import theo khách sạn. |
| `GET` | `/api/import-batches/:id` | Lấy chi tiết batch import. |

### Reviews

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/reviews` | Tạo review thủ công. |
| `GET` | `/api/reviews` | Lấy danh sách review. |
| `GET` | `/api/reviews/hotel/:hotelId` | Lấy review theo khách sạn. |
| `GET` | `/api/reviews/:id` | Lấy chi tiết review. |
| `PATCH` | `/api/reviews/:id` | Cập nhật review. |
| `DELETE` | `/api/reviews/:id` | Xóa review. |
| `POST` | `/api/reviews/:id/generate-response` | Sinh phản hồi mẫu cho review. |
| `GET` | `/api/reviews/:id/responses` | Lấy các phản hồi của review. |
| `PATCH` | `/api/reviews/responses/:responseId/status` | Cập nhật trạng thái phản hồi. |

### Analysis

Analysis là module rule-based để phân tích aspect, sentiment và issue.

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/analysis/seed-aspects` | Tạo các aspect mặc định. |
| `GET` | `/api/analysis/aspects` | Lấy danh sách aspect. |
| `POST` | `/api/analysis/reviews/:reviewId/analyze` | Phân tích một review. |
| `POST` | `/api/analysis/hotels/:hotelId/analyze-reviews` | Phân tích tất cả review của khách sạn. |
| `GET` | `/api/analysis/reviews/:reviewId` | Lấy kết quả phân tích của review. |
| `POST` | `/api/analysis/hotels/:hotelId/issue-clusters` | Tạo issue cluster cho khách sạn. |
| `GET` | `/api/analysis/hotels/:hotelId/issue-clusters` | Lấy issue cluster của khách sạn. |

Các aspect mặc định:

- `room`
- `service`
- `food`
- `checkin`
- `location`
- `value`

Các nhóm issue demo:

- Check-in chậm
- Phòng ồn
- Vệ sinh phòng chưa tốt
- Chất lượng ẩm thực cần cải thiện
- Dịch vụ nhân viên chưa ổn định
- Giá trị chưa tương xứng

### Pipeline

Pipeline gom nhiều bước phân tích vào một endpoint.

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/pipeline/hotels/:hotelId/run` | Chạy pipeline phân tích đầy đủ cho khách sạn. |

Pipeline hiện chạy các bước:

1. Tạo analysis job.
2. Dịch/lưu review translation demo.
3. Log model run demo.
4. Phân tích review.
5. Tạo issue cluster.
6. Tạo insight.
7. Tạo recommendation.
8. Tạo trend metric.
9. Tạo review embedding đơn giản.
10. Tạo competitor comparison.
11. Tạo dashboard report snapshot.
12. Đóng analysis job.

### Dashboard

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `GET` | `/api/dashboard` | Dashboard tổng quan đơn giản. |
| `GET` | `/api/dashboard/hotels/:hotelId` | Dashboard theo khách sạn. |
| `GET` | `/api/dashboard/hotels/:hotelId/trends` | Trend review/rating theo ngày. |
| `GET` | `/api/dashboard/hotels/:hotelId/issues-summary` | Tóm tắt issue nổi bật. |

Dashboard trả các nhóm dữ liệu như:

- Tổng số review.
- Rating trung bình.
- Issue nổi bật.
- Trend theo ngày.
- Breakdown theo platform/aspect nếu có dữ liệu.

### Issues

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `GET` | `/api/issues/hotels/:hotelId` | Lấy danh sách issue theo khách sạn. |
| `GET` | `/api/issues/:id` | Lấy chi tiết issue. |
| `GET` | `/api/issues/:id/evidence` | Lấy review/evidence liên quan issue. |
| `PATCH` | `/api/issues/:id/status` | Cập nhật trạng thái issue. |
| `PATCH` | `/api/issues/:id/severity` | Cập nhật mức độ nghiêm trọng. |

### Recommendations

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/recommendations/hotels/:hotelId/generate` | Tạo recommendation từ issue. |
| `GET` | `/api/recommendations/hotels/:hotelId` | Lấy recommendation theo khách sạn. |
| `GET` | `/api/recommendations/:id` | Lấy chi tiết recommendation. |
| `PATCH` | `/api/recommendations/:id/status` | Cập nhật trạng thái recommendation. |

### Chat

Chat đọc dữ liệu hiện có của khách sạn, review, issue, recommendation và rating để trả lời theo ngữ cảnh.

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/chat/hotels/:hotelId/ask` | Hỏi đáp theo dữ liệu khách sạn. |
| `GET` | `/api/chat/hotels/:hotelId/suggested-questions` | Lấy câu hỏi gợi ý. |

Body ví dụ:

```json
{
  "question": "Khách sạn hiện tại có vấn đề nào cần ưu tiên?"
}
```

### Competitors

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/competitors` | Tạo khách sạn đối thủ. |
| `GET` | `/api/competitors/hotels/:hotelId` | Lấy competitor theo khách sạn. |
| `GET` | `/api/competitors/hotels/:hotelId/summary` | Lấy tóm tắt competitor. |
| `GET` | `/api/competitors/:id` | Lấy chi tiết competitor. |
| `PATCH` | `/api/competitors/:id` | Cập nhật competitor. |
| `DELETE` | `/api/competitors/:id` | Xóa competitor. |

Ví dụ tạo competitor:

```json
{
  "hotelId": 1,
  "name": "Ocean Pearl Competitor Hotel",
  "address": "Vo Nguyen Giap, Da Nang",
  "city": "Da Nang",
  "country": "Vietnam",
  "starRating": 4,
  "profileUrl": "https://demo.local/competitors/ocean-pearl",
  "note": "Competitor demo"
}
```

Competitor comparison:

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/competitor-comparisons/hotels/:hotelId/generate` | Tạo benchmark với competitor. |
| `GET` | `/api/competitor-comparisons/hotels/:hotelId` | Lấy kết quả comparison. |

### Insights

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/insights/hotels/:hotelId/generate` | Tạo insight từ issue/review. |
| `GET` | `/api/insights/hotels/:hotelId` | Lấy insight theo khách sạn. |
| `GET` | `/api/insights/:id` | Lấy chi tiết insight. |

### Trend Metrics

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/trend-metrics/hotels/:hotelId/generate` | Tạo metric theo ngày. |
| `GET` | `/api/trend-metrics/hotels/:hotelId` | Lấy metric theo ngày. |

Metric chính:

- `review_count`
- `avg_rating`

### Dashboard Reports

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/dashboard-reports/hotels/:hotelId/generate` | Tạo snapshot report JSON. |
| `GET` | `/api/dashboard-reports/hotels/:hotelId` | Lấy report snapshot theo khách sạn. |

### Review Translations

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/review-translations/reviews/:reviewId/translate` | Dịch/lưu translation demo cho một review. |
| `POST` | `/api/review-translations/hotels/:hotelId/process` | Xử lý translation cho review của khách sạn. |
| `GET` | `/api/review-translations/reviews/:reviewId` | Lấy translation của review. |

### Review Embeddings (pgvector)

Embedding thật qua FastAPI MiniLM 384d, lưu cột `vector(384)` trong PostgreSQL, tìm kiếm KNN bằng cosine distance (`<=>`).

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/review-embeddings/reviews/:reviewId/generate` | Sinh embedding cho một review. |
| `POST` | `/api/review-embeddings/hotels/:hotelId/generate` | Sinh embedding cho toàn bộ review của khách sạn. |
| `POST` | `/api/review-embeddings/hotels/:hotelId/search` | Semantic search review theo truy vấn. |

Body search ví dụ:

```json
{
  "query": "phong oc ban, ve sinh kem"
}
```

Pipeline tự gọi sinh embedding sau khi phân tích. Chat AI dùng kết quả search làm `context.relevantReviews`.

### AI Ops

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `GET` | `/api/ai-ops/hotels/:hotelId/jobs` | Lấy analysis job theo khách sạn. |
| `GET` | `/api/ai-ops/jobs/:jobId/model-runs` | Lấy model run theo job. |
| `POST` | `/api/ai-ops/prompt-versions` | Tạo prompt version. |
| `GET` | `/api/ai-ops/prompt-versions` | Lấy danh sách prompt version. |

### Audit Logs

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/audit-logs` | Tạo audit log. |
| `GET` | `/api/audit-logs` | Lấy danh sách audit log. |
| `GET` | `/api/audit-logs/entity/:entityType/:entityId` | Lấy audit log theo entity. |
| `GET` | `/api/audit-logs/user/:userId` | Lấy audit log theo user. |

### Hotel Platform Accounts

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| `POST` | `/api/hotel-platform-accounts` | Tạo account mapping giữa hotel và platform. |
| `GET` | `/api/hotel-platform-accounts` | Lấy danh sách account mapping. |
| `GET` | `/api/hotel-platform-accounts/hotels/:hotelId` | Lấy account mapping theo khách sạn. |
| `GET` | `/api/hotel-platform-accounts/:id` | Lấy chi tiết account mapping. |
| `PATCH` | `/api/hotel-platform-accounts/:id` | Cập nhật account mapping. |
| `DELETE` | `/api/hotel-platform-accounts/:id` | Xóa account mapping. |

## Luồng Demo Nhanh

### Luồng thủ công trên Swagger

1. Mở `http://localhost:3005/api/docs`.
2. Gọi `POST /api/auth/login`.
3. Copy `accessToken`.
4. Bấm nút Authorize trên Swagger và nhập `Bearer <accessToken>`.
5. Tạo organization.
6. Tạo hotel.
7. Tạo platform.
8. Import review bằng `/api/uploads/reviews/json-body`.
9. Chạy `/api/pipeline/hotels/:hotelId/run`.
10. Xem dashboard, trends, issues, recommendations, insights, reports.
11. Gọi `/api/chat/hotels/:hotelId/ask`.

### Luồng tự động bằng script

Chạy backend trước:

```powershell
npm.cmd run start:dev
```

Mở terminal khác trong thư mục `backend/`:

```powershell
npm.cmd run seed:demo
```

Script sẽ tự động:

- Login admin.
- Tạo organization demo.
- Tạo hotel demo.
- Tạo platform demo.
- Tạo 3 competitor demo.
- Đọc `reviews_sample.json`.
- Gắn `hotelId` và `platformId` thật.
- Import 90 review.
- Chạy pipeline.
- Gọi thử dashboard, trends, issues, recommendations, insights, reports và chat.

Nếu backend chạy ở URL khác:

```powershell
$env:BASE_URL="http://localhost:3005"
npm.cmd run seed:demo
```

Nếu tài khoản admin khác:

```powershell
$env:ADMIN_EMAIL="admin@ai20k.com"
$env:ADMIN_PASSWORD="123456"
npm.cmd run seed:demo
```

## Demo Data

Thư mục `demo-data/` gồm:

| File | Mục đích |
| --- | --- |
| `reviews_sample.json` | 90 review demo để import bằng JSON body. |
| `reviews_sample.csv` | 90 review demo để import bằng CSV file. |
| `seed-demo-data.js` | Script tạo dữ liệu demo và gọi flow API. |
| `cleanup-demo-data.js` | Script dọn dữ liệu demo/test khỏi database. |
| `README_DEMO.md` | Hướng dẫn chi tiết riêng cho demo data. |

Dataset demo có review tiếng Việt không dấu và tiếng Anh để tránh lỗi encoding khi import CSV/JSON trên Windows.

Sau khi demo/test xong, dọn dữ liệu demo:

```powershell
npm.cmd run cleanup:demo
```

Script cleanup xóa dữ liệu theo pattern demo:

- Organization: `AI20K Demo Hotel Group%`, `Flow Org%`
- Hotel: `AI20K Seaside Demo Hotel%`, `Flow Hotel%`
- Platform: `Google Maps Demo%`, `Google Flow%`
- Review: `external_review_id like 'mvp-demo-%'`

Script cũng dọn các bảng phát sinh liên quan như sentiment, aspect mapping, issue, recommendation, insight, trend metric, dashboard report, analysis job, model run, import batch và competitor demo.

## Kiểm Thử

Build:

```powershell
npm.cmd run build
```

Unit/smoke tests:

```powershell
npm.cmd test -- --runInBand
```

E2E auth test:

```powershell
npm.cmd run test:e2e
```

Kết quả kiểm tra gần nhất:

```text
npm.cmd run build -> pass
npm.cmd test -- --runInBand -> 22/22 tests pass
```

Smoke test API đã pass các endpoint chính:

```text
GET  /api -> 200
GET  /api/health -> 200
GET  /api/docs -> 200
GET  /api/auth/me -> 200
GET  /api/dashboard/hotels/:hotelId -> 200
GET  /api/dashboard/hotels/:hotelId/trends -> 200
GET  /api/issues/hotels/:hotelId -> 200
GET  /api/recommendations/hotels/:hotelId -> 200
GET  /api/insights/hotels/:hotelId -> 200
GET  /api/dashboard-reports/hotels/:hotelId -> 200
GET  /api/chat/hotels/:hotelId/suggested-questions -> 200
POST /api/chat/hotels/:hotelId/ask -> 201
```

## Lưu Ý Vận Hành

- Backend NestJS chạy ở port `3005`.
- FastAPI AI chạy ở port **`5000`** (`AI_SERVICE_URL=http://localhost:5000`).
- PostgreSQL pgvector chạy ở port `5432` (Docker: `docker-compose.dev.yml`).
- Password DB chuẩn team: **`123456`** (khớp `backend/.env.example` và compose file).
- `backend/.env` là file local, không commit lên Git.
- Người clone repo cần import `backend/database/01_schema_postgresql.sql` trước khi chạy API.
- `synchronize: false` giúp tránh TypeORM tự sửa schema ngoài ý muốn.
- Pipeline phân tích gọi FastAPI AI; nếu AI service tắt sẽ fallback rule-based.
- Review embedding dùng pgvector `vector(384)` + MiniLM; cần FastAPI :5000 đang chạy để sinh vector.
- Competitor comparison hiện dựa trên competitor đã tạo trong hệ thống, chưa crawl dữ liệu thật từ bên ngoài.
- Dashboard report hiện là snapshot JSON, chưa export PDF/Excel.
- Chi tiết onboarding: [`docs/PROJECT_STRUCTURE.md`](../docs/PROJECT_STRUCTURE.md).
