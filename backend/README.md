# AI20K-193 Review Intelligence Backend

Backend này là API NestJS cho hệ thống phân tích review khách sạn đa nền tảng. Hệ thống cho phép đăng nhập, quản lý tổ chức/khách sạn/platform, import review, chạy pipeline phân tích, sinh dashboard, issue, recommendation, insight, báo cáo và chat hỏi đáp theo dữ liệu khách sạn.

## Trạng thái hiện tại

Backend hiện đã hoàn thành luồng MVP chính:

1. `POST /api/auth/login`
2. Authorize bằng `Bearer token`
3. `GET /api/auth/me`
4. `POST /api/organizations`
5. `POST /api/hotels`
6. `POST /api/platforms`
7. `POST /api/uploads/reviews/json-body` hoặc `POST /api/uploads/reviews/csv-file`
8. `POST /api/pipeline/hotels/{hotelId}/run`
9. `GET /api/dashboard/hotels/{hotelId}`
10. `GET /api/dashboard/hotels/{hotelId}/trends`
11. `GET /api/issues/hotels/{hotelId}`
12. `GET /api/recommendations/hotels/{hotelId}`
13. `POST /api/reviews/{reviewId}/generate-response`
14. `POST /api/chat/hotels/{hotelId}/ask`

Ngoài 14 bước chính, backend đã có thêm các phần phục vụ MVP đầy đủ hơn:

- Import batch tracking.
- Review translation/language detection persistence.
- AI operation logging: analysis jobs, model runs, prompt versions.
- Issue clustering.
- Insight generation.
- Trend metric persistence.
- Competitor hotel và competitor comparison.
- Dashboard report snapshot.
- Review embedding/search đơn giản cho truy vấn demo.
- Demo seed data và cleanup data.

## Công nghệ

- NestJS 11
- TypeScript
- PostgreSQL
- TypeORM
- JWT authentication
- Swagger/OpenAPI
- Jest e2e/unit smoke tests

## Cấu hình môi trường

File `.env` hiện dùng các biến:

```env
APP_PORT=8000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=123456
DB_DATABASE=ai20k_193_review_intelligence

JWT_SECRET=ai20k_193_secret_key
JWT_EXPIRES_IN=7d

UPLOAD_DIR=uploads
```

Database cần được tạo trước bằng schema PostgreSQL của dự án. Backend đang dùng `synchronize: false`, nên app không tự tạo/sửa bảng khi chạy.

## Cài đặt và chạy

Cài dependency:

```bash
npm install
```

Build:

```bash
npm run build
```

Chạy production build:

```bash
npm run start:prod
```

Chạy dev:

```bash
npm run start:dev
```

Khi chạy thành công:

- API base URL: `http://localhost:8000/api`
- Swagger docs: `http://localhost:8000/api/docs`

## Tài khoản demo

Tài khoản admin mặc định dùng trong test/seed:

```json
{
  "email": "admin@ai20k.com",
  "password": "123456"
}
```

Sau khi login, dùng `accessToken` làm header:

```http
Authorization: Bearer <accessToken>
```

## Các module đã làm

### Auth

- `POST /api/auth/login`: đăng nhập, trả JWT token.
- `GET /api/auth/me`: lấy thông tin user hiện tại.
- JWT guard và role guard đã được áp dụng cho các route nghiệp vụ chính.

### Organizations

- Tạo và quản lý tổ chức khách sạn.
- Dùng làm root ownership cho hotel.

### Hotels

- Tạo khách sạn theo organization.
- Là đối tượng trung tâm cho review, pipeline, dashboard, issue, recommendation và chat.

### Platforms

- Tạo platform review như Google Maps, Booking, Tripadvisor.
- Review import cần `platformId`.

### Uploads và Import Batches

- `POST /api/uploads/reviews/json-body`: import review từ JSON array.
- `POST /api/uploads/reviews/json-file`: import review từ file JSON.
- `POST /api/uploads/reviews/csv-file`: import review từ CSV.
- Mỗi lần import có `importBatchId`, `totalRows`, `successRows`, `failedRows`, `status`, `finishedAt`.

Review import hỗ trợ các field chính:

- `hotelId`
- `platformId`
- `externalReviewId`
- `authorName`
- `originalRating`
- `normalizedRating`
- `reviewTitle`
- `reviewText`
- `language`
- `travelerType`
- `roomType`
- `stayDate`
- `reviewDate`
- `sourceUrl`
- `rawPayload`

### Analysis

Pipeline phân tích review theo rule-based MVP:

- Seed default aspects: room, service, food, checkin, location, value.
- Gắn aspect theo keyword.
- Sinh sentiment result theo từ khóa tích cực/tiêu cực.
- Tạo issue cluster theo các vấn đề nổi bật:
  - Check-in chậm
  - Phòng ồn
  - Vệ sinh phòng chưa tốt
  - Chất lượng ẩm thực cần cải thiện
  - Dịch vụ nhân viên chưa ổn định
  - Giá trị chưa tương xứng

`priorityScore` của issue đã được giới hạn để không vượt precision của database khi dataset lớn.

### Pipeline

Endpoint:

```http
POST /api/pipeline/hotels/{hotelId}/run
```

Pipeline hiện chạy các bước:

- Tạo analysis job.
- Dịch/lưu review translation.
- Log model run demo.
- Phân tích review.
- Tạo issue cluster.
- Tạo insight.
- Tạo recommendation.
- Tạo trend metrics.
- Tạo review embeddings.
- Tạo competitor comparisons.
- Tạo dashboard report snapshot.
- Đóng analysis job.

### Dashboard

Endpoint:

```http
GET /api/dashboard/hotels/{hotelId}
GET /api/dashboard/hotels/{hotelId}/trends
```

Dashboard trả dữ liệu tổng quan:

- Tổng số review.
- Rating trung bình.
- Issue nổi bật.
- Trend theo ngày.
- Breakdown theo platform/aspect nếu có dữ liệu.

### Issues

Endpoint:

```http
GET /api/issues/hotels/{hotelId}
```

Trả danh sách issue cluster theo khách sạn, gồm severity, review count, impact score và trạng thái.

### Recommendations

Endpoint:

```http
GET /api/recommendations/hotels/{hotelId}
```

Sinh đề xuất cải thiện từ issue cluster. Dùng cho dashboard hoặc màn hình action plan.

### Reviews

Endpoint nổi bật:

```http
POST /api/reviews/{reviewId}/generate-response
```

Sinh phản hồi mẫu cho một review cụ thể.

### Chat

Endpoint:

```http
POST /api/chat/hotels/{hotelId}/ask
```

Body mẫu:

```json
{
  "question": "Tình hình khách sạn hiện tại thế nào, vấn đề nào cần ưu tiên?"
}
```

Chat đọc dữ liệu hiện có của hotel, issue, recommendation và rating để trả lời theo ngữ cảnh.

### Competitors

Endpoint:

```http
POST /api/competitors
GET /api/competitors/hotels/{hotelId}
GET /api/competitors/hotels/{hotelId}/summary
```

Schema competitor đã được căn theo database thật:

- `name`
- `address`
- `city`
- `country`
- `star_rating`
- `profile_url`
- `note`

API vẫn nhận `competitorName` để frontend dễ gửi payload.

### Insights

Endpoint:

```http
GET /api/insights/hotels/{hotelId}
```

Sinh insight từ issue cluster để dùng cho dashboard hoặc báo cáo quản trị.

### Trend Metrics

Endpoint:

```http
GET /api/trend-metrics/hotels/{hotelId}
```

Lưu metric theo ngày:

- `review_count`
- `avg_rating`

### Dashboard Reports

Endpoint:

```http
GET /api/dashboard-reports/hotels/{hotelId}
```

Pipeline tạo snapshot report JSON để lưu lại trạng thái dashboard theo thời điểm.

### Review Embeddings

Endpoint:

```http
POST /api/review-embeddings/hotels/{hotelId}/search
```

MVP hiện dùng embedding/search đơn giản theo keyword/hash để hỗ trợ truy vấn demo, chưa phải vector search production-grade.

## Demo data

Thư mục [demo-data](./demo-data) có:

- [reviews_sample.json](./demo-data/reviews_sample.json): 90 review demo.
- [reviews_sample.csv](./demo-data/reviews_sample.csv): 90 review demo dạng CSV.
- [README_DEMO.md](./demo-data/README_DEMO.md): hướng dẫn chi tiết phần demo data.
- [seed-demo-data.js](./demo-data/seed-demo-data.js): script nối data tự động.
- [cleanup-demo-data.js](./demo-data/cleanup-demo-data.js): script dọn data demo/test.

Dataset demo có:

- 90 review.
- Dữ liệu từ `2026-03-01` đến `2026-06-11`.
- Rating tốt/trung bình/xấu.
- Review tiếng Việt không dấu và tiếng Anh để tránh lỗi encoding trong CSV/JSON.
- Keyword đủ cho pipeline phát hiện các nhóm issue MVP.

## Nối data demo tự động

Chạy backend trước:

```bash
npm run build
npm run start:prod
```

Mở terminal khác và chạy:

```bash
npm run seed:demo
```

Script này tự động:

- Login admin.
- Tạo organization demo.
- Tạo hotel demo.
- Tạo platform demo.
- Tạo 3 competitor demo.
- Đọc `reviews_sample.json`.
- Gắn `hotelId` và `platformId` thật.
- Import 90 review.
- Chạy pipeline.
- Gọi thử dashboard, trends, issues, recommendations, insights, dashboard reports và chat.
- Ghi kết quả vào `demo-data/last-seed-result.json`.

Nếu backend không chạy ở `localhost:8000`, dùng:

```bash
BASE_URL=http://localhost:8000 npm run seed:demo
```

Nếu tài khoản admin khác:

```bash
ADMIN_EMAIL=admin@ai20k.com ADMIN_PASSWORD=123456 npm run seed:demo
```

## Dọn data demo/test

Sau khi test xong, chạy:

```bash
npm run cleanup:demo
```

Script cleanup xóa các dữ liệu demo/test theo pattern:

- Organization: `AI20K Demo Hotel Group%`, `Flow Org%`
- Hotel: `AI20K Seaside Demo Hotel%`, `Flow Hotel%`
- Platform: `Google Maps Demo%`, `Google Flow%`
- Review: `external_review_id like 'mvp-demo-%'`

Script cũng xóa các bảng phát sinh liên quan như:

- Review aspects
- Sentiment results
- Review translations
- Review embeddings
- Review issue mappings
- Issue clusters
- Recommendations
- Insights
- Trend metrics
- Competitor comparisons
- Dashboard reports
- Analysis jobs
- Model runs
- Import batches
- Competitor hotels

Sau cleanup, `demo-data/last-seed-result.json` cũng được xóa.

## Kiểm thử

Build:

```bash
npm run build
```

Unit/smoke tests:

```bash
npm test -- --runInBand
```

E2E auth test:

```bash
npm run test:e2e
```

Kết quả kiểm cuối:

- `npm run seed:demo`: pass full flow.
- Import demo review: `90/90`, failed `0`.
- Pipeline: pass.
- Dashboard: pass.
- Trends: `90` điểm.
- Issues: `5`.
- Recommendations: `5`.
- Insights: `5`.
- Dashboard reports: `1`.
- Chat: pass.
- `npm run cleanup:demo`: đã dọn sạch data demo/test.
- Count demo còn lại sau cleanup: org `0`, hotel `0`, platform `0`, review `0`.
- `npm run build`: pass.
- `npm test -- --runInBand`: `22/22` pass.
- `npm run test:e2e`: pass.

## Luồng MVP khuyến nghị để demo

1. Chạy backend.
2. Chạy `npm run seed:demo`.
3. Mở Swagger tại `http://localhost:8000/api/docs`.
4. Login lấy token.
5. Dùng `hotelId` trong `demo-data/last-seed-result.json`.
6. Gọi:

```http
GET /api/dashboard/hotels/{hotelId}
GET /api/dashboard/hotels/{hotelId}/trends
GET /api/issues/hotels/{hotelId}
GET /api/recommendations/hotels/{hotelId}
GET /api/insights/hotels/{hotelId}
GET /api/dashboard-reports/hotels/{hotelId}
POST /api/chat/hotels/{hotelId}/ask
```

7. Sau khi demo/test xong, chạy `npm run cleanup:demo`.

## Lưu ý giới hạn MVP

- Phân tích sentiment/aspect/issue hiện là rule-based MVP, chưa gọi AI model thật.
- Review embedding/search là bản đơn giản để demo luồng dữ liệu, chưa phải vector database production.
- Competitor comparison hiện lưu benchmark theo competitor đã tạo, nhưng chưa crawl rating thật từ đối thủ.
- Dashboard report là snapshot JSON từ dữ liệu hiện có, chưa có export PDF/Excel.
- Tests hiện gồm e2e auth và smoke tests cho module import/compile; chưa phải test nghiệp vụ sâu cho từng service.
