# Demo Data cho MVP Backend

Thu muc nay chua bo du lieu mau du sach de chay MVP review intelligence backend.

## Dieu kien truoc khi seed

Can chay **ca 3 service** truoc `npm run seed:demo`:

| Service | Port | Lenh |
|---------|------|------|
| PostgreSQL pgvector | 5432 | `docker compose -f docker-compose.dev.yml up -d` (tu root repo) |
| FastAPI AI | 5000 | `uvicorn src.main:app --reload --host 127.0.0.1 --port 5000` |
| NestJS backend | 3005 | `npm run start:dev` (trong `backend/`) |

- Import schema: `backend/database/01_schema_postgresql.sql` (co extension `vector`, cot `embedding vector(384)`).
- Password DB chuan team: **`123456`** (`backend/.env` + `docker-compose.dev.yml`).
- NestJS can `AI_SERVICE_URL=http://localhost:5000` trong `backend/.env`.
- Lan dau seed/pipeline se tai model MiniLM (~470MB) de sinh embedding pgvector.

Neu chua co user admin, dang ky hoac tao bang SQL truoc khi seed (xem `docs/PROJECT_STRUCTURE.md`).

## Noi dung

- `reviews_sample.json`: 90 review demo de import bang `POST /api/uploads/reviews/json-body`.
- `reviews_sample.csv`: cung 90 review demo de import bang `POST /api/uploads/reviews/csv-file`.
- Review trai deu tu `2026-03-01` den `2026-06-11`, co rating cao/thap/trung binh, tieng Viet va tieng Anh.
- Noi dung co keyword dung voi pipeline hien tai: `phong`, `sach`, `on`, `nhan vien`, `dich vu`, `bua sang`, `check-in`, `nhan phong`, `vi tri`, `gia`, `dat`, `value`.

## Demo seed payload

Dang nhap lay token:

```bash
POST /api/auth/login
{
  "email": "admin@ai20k.com",
  "password": "123456"
}
```

Tao organization demo:

```json
{
  "name": "AI20K Demo Hotel Group",
  "plan": "pro",
  "status": "active"
}
```

Tao khach san demo bang `POST /api/hotels` sau khi co `organizationId`:

```json
{
  "organizationId": "REPLACE_ORGANIZATION_ID",
  "name": "AI20K Seaside Demo Hotel",
  "address": "123 Vo Nguyen Giap, Son Tra",
  "city": "Da Nang",
  "country": "Vietnam",
  "starRating": 5,
  "description": "Khach san demo ven bien dung cho MVP review intelligence",
  "status": "active"
}
```

Tao platform demo bang `POST /api/platforms`:

```json
{
  "name": "Google Maps Demo",
  "baseUrl": "https://maps.google.com",
  "platformType": "review_platform",
  "ratingScaleMin": "1.00",
  "ratingScaleMax": "5.00",
  "isActive": true
}
```

Tao competitor demo bang `POST /api/competitors` sau khi co `hotelId`:

```json
[
  {
    "hotelId": "REPLACE_HOTEL_ID",
    "competitorName": "Ocean Pearl Competitor Hotel",
    "address": "Vo Nguyen Giap, Son Tra",
    "city": "Da Nang",
    "country": "Vietnam",
    "starRating": 5,
    "profileUrl": "https://demo.local/competitors/ocean-pearl",
    "note": "Doi thu truc tiep cung phan khuc resort ven bien"
  },
  {
    "hotelId": "REPLACE_HOTEL_ID",
    "competitorName": "Golden Bay Business Hotel",
    "address": "Bach Dang, Hai Chau",
    "city": "Da Nang",
    "country": "Vietnam",
    "starRating": 4,
    "profileUrl": "https://demo.local/competitors/golden-bay",
    "note": "Doi thu gan trung tam, manh ve khach business"
  },
  {
    "hotelId": "REPLACE_HOTEL_ID",
    "competitorName": "Lotus Riverside Hotel",
    "address": "Tran Hung Dao, Son Tra",
    "city": "Da Nang",
    "country": "Vietnam",
    "starRating": 4,
    "profileUrl": "https://demo.local/competitors/lotus-riverside",
    "note": "Doi thu co gia tot hon, phu hop de so sanh value"
  }
]
```

## Cach import review JSON

1. Mo `reviews_sample.json`.
2. Thay tat ca `REPLACE_HOTEL_ID` bang id cua khach san demo.
3. Thay tat ca `REPLACE_PLATFORM_ID` bang id cua platform demo.
4. Goi:

```bash
POST /api/uploads/reviews/json-body
Authorization: Bearer <token>
Content-Type: application/json

<body la mang JSON trong reviews_sample.json>
```

## Cach import CSV

1. Mo `reviews_sample.csv`.
2. Thay tat ca `REPLACE_HOTEL_ID` va `REPLACE_PLATFORM_ID`.
3. Upload file bang form-data:

```bash
POST /api/uploads/reviews/csv-file
Authorization: Bearer <token>
form-data: file=@demo-data/reviews_sample.csv
```

## Luong chay sau khi import

Sau khi import thanh cong, chay pipeline (can FastAPI AI :5000 dang chay):

```bash
POST /api/pipeline/hotels/{hotelId}/run
Authorization: Bearer <token>
```

Pipeline se:

1. Goi FastAPI phan tich review (`/api/v1/ai/analyze-review-batch`).
2. Sinh embedding MiniLM 384d va luu vao PostgreSQL pgvector.
3. Tao issue clusters, recommendations, insights, trends, dashboard report.

Sau do kiem tra cac API MVP:

```bash
GET /api/dashboard/hotels/{hotelId}
GET /api/dashboard/hotels/{hotelId}/trends
GET /api/issues/hotels/{hotelId}
GET /api/recommendations/hotels/{hotelId}
GET /api/insights/hotels/{hotelId}
GET /api/trend-metrics/hotels/{hotelId}
GET /api/dashboard-reports/hotels/{hotelId}
POST /api/chat/hotels/{hotelId}/ask
```

## Ghi chu chat mau

```json
{
  "question": "Tinh hinh khach san hien tai the nao, van de nao can uu tien?"
}
```

Response co `context.relevantReviews` — review lien quan tu pgvector semantic search (can embedding da duoc sinh sau pipeline).

## Cach noi data tu dong

Neu backend **va FastAPI AI** dang chay o local, co the seed toan bo demo data bang mot lenh:

```bash
npm run seed:demo
```

Lenh nay se tu dong:

- Login bang admin mac dinh (`admin@ai20k.com` / `123456`).
- Tao organization demo.
- Tao khach san demo.
- Tao platform demo.
- Tao 3 competitor demo.
- Doc `reviews_sample.json`, gan `hotelId` va `platformId` that.
- Import 90 review qua `POST /api/uploads/reviews/json-body`.
- Chay `POST /api/pipeline/hotels/{hotelId}/run` (goi FastAPI AI + sinh pgvector embeddings).
- Goi thu dashboard, trends, issues, recommendations, insights, reports va chat.
- Ghi ket qua vao `demo-data/last-seed-result.json`.

Neu backend chay khac host hoac tai khoan admin khac, dung bien moi truong:

```bash
BASE_URL=http://localhost:3005 ADMIN_EMAIL=admin@ai20k.com ADMIN_PASSWORD=123456 npm run seed:demo
```
