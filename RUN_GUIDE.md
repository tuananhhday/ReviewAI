# 🚀 Hướng Dẫn Khởi Chạy Dự Án (ReviewAI - C2-App-143)

Dự án **ReviewAI** là một monorepo gồm 3 tầng dịch vụ chính:
1. **Frontend**: Next.js (chạy ở cổng `3000`)
2. **Backend API**: NestJS (chạy ở cổng `3005`)
3. **AI Service**: FastAPI (chạy ở cổng `5000`)
4. **Database**: PostgreSQL tích hợp `pgvector` chạy qua Docker (chạy ở cổng `5432`)

Dưới đây là các bước chi tiết để khởi chạy toàn bộ hệ thống từ lúc bật Docker đến khi chạy Frontend và API Backend.

---

## 📋 Yêu Cầu Hệ Thống Trước Khi Chạy
Đảm bảo máy tính của bạn đã cài đặt sẵn các công cụ sau:
- **Docker Desktop** (đang được bật và hoạt động)
- **Node.js** (Phiên bản khuyến nghị: 20+)
- **Python** (Phiên bản khuyến nghị: 3.11+)

---

## ⚙️ Bước 1: Cấu Hình Biến Môi Trường (Environment Variables)

Hệ thống cần cấu hình các file `.env` riêng biệt cho từng tầng. Hãy tạo các file `.env` này từ file `.env.example` tương ứng:

### 1. File `.env` tại Thư Mục Gốc (Root) - Dành cho FastAPI AI Service
Tạo file `.env` từ `.env.example` tại thư mục gốc:
```bash
cp .env.example .env
```
Nội dung file `.env` cần lưu ý:
- `OPENAI_API_KEY`: API Key của OpenAI (hoặc Gemini/OpenRouter tuỳ cấu hình).
- `DATABASE_URL`: `postgresql://postgres:123456@localhost:5432/ai20k_193_review_intelligence` (mật khẩu mặc định là `123456`).

### 2. File `.env` tại thư mục `backend/` - Dành cho NestJS Backend API
Tạo file `backend/.env` từ `backend/.env.example`:
```bash
cd backend
cp .env.example .env
cd ..
```
Nội dung quan trọng cần kiểm tra:
- `DB_PASSWORD=123456`
- `DB_DATABASE=ai20k_193_review_intelligence`
- `AI_SERVICE_URL=http://localhost:5000`

### 3. File `.env` tại thư mục `frontend/` - Dành cho Next.js UI
Tạo file `frontend/.env` từ `frontend/.env.example`:
```bash
cd frontend
cp .env.example .env
cd ..
```
Nội dung cần kiểm tra:
- `BACKEND_API_URL=http://localhost:3005`

---

## 🐳 Bước 2: Khởi Tạo Database PostgreSQL pgvector (Docker)

Mở Terminal tại thư mục gốc của dự án và chạy các lệnh dưới đây:

### 1. Khởi động Container PostgreSQL:
```bash
docker compose -f docker-compose.dev.yml up -d
```
> Lệnh này sẽ tải và khởi chạy container PostgreSQL hỗ trợ `pgvector` dưới dạng background.

### 2. Import Schema Cơ Sở Dữ Liệu:
Sau khi container Postgres đã chạy ổn định, tiến hành import schema khởi tạo.

- **Trên Windows (Sử dụng PowerShell):**
  ```powershell
  Get-Content 01_schema_postgresql.sql -Raw | docker exec -i c2_app_143_postgres psql -U postgres -d ai20k_193_review_intelligence
  ```

- **Trên Linux / macOS / Git Bash:**
  ```bash
  docker exec -i c2_app_143_postgres psql -U postgres -d ai20k_193_review_intelligence < 01_schema_postgresql.sql
  ```

---

## 🐍 Bước 3: Chạy FastAPI AI Service (Cổng 5000)

Dịch vụ AI xử lý các tác vụ như tính toán embedding và phân tích batch. Thực hiện các lệnh sau từ thư mục gốc của dự án:

### 1. Tạo môi trường ảo Python (Virtual Environment):
```bash
python -m venv .venv
```

### 2. Kích hoạt môi trường ảo:
- **Trên Windows (PowerShell):**
  ```powershell
  .\.venv\Scripts\Activate.ps1
  ```
- **Trên Linux / macOS / Git Bash:**
  ```bash
  source .venv/bin/activate
  ```

### 3. Cài đặt các thư viện cần thiết:
```bash
pip install -r requirements.txt
```

### 4. Khởi động AI Service:
```bash
uvicorn src.main:app --reload --host 127.0.0.1 --port 5000
```
> AI Service sẽ hoạt động tại: `http://localhost:5000`

---

## 🟩 Bước 4: Chạy NestJS Backend API (Cổng 3005)

Mở một **Terminal mới**, di chuyển vào thư mục `backend` và thực hiện các lệnh sau:

### 1. Cài đặt các thư viện phụ thuộc:
```bash
cd backend
npm install
```

### 2. Chạy Seed Dữ Liệu Demo (Bắt buộc):
Lệnh này sẽ khởi tạo thông tin khách sạn mẫu, review mẫu và tạo vector embeddings vào database:
```bash
npm run seed:demo
```

### 3. Khởi động Backend API ở chế độ Development:
```bash
npm run start:dev
```
> API Backend sẽ hoạt động tại: `http://localhost:3005`
> Bạn có thể truy cập tài liệu Swagger tại: `http://localhost:3005/api/docs`

---

## 🟦 Bước 5: Chạy Next.js Frontend (Cổng 3000)

Mở một **Terminal mới** khác, di chuyển vào thư mục `frontend` và thực hiện các lệnh sau:

### 1. Cài đặt các thư viện phụ thuộc:
```bash
cd frontend
npm install
```

### 2. Khởi động Frontend ở chế độ Development:
```bash
npm run dev
```
> Ứng dụng Frontend sẽ hoạt động tại: `http://localhost:3000`

### 3. (Tùy chọn) Chạy Smoke Test kiểm tra giao diện và kết nối:
```bash
npm run smoke
```

---

## 📊 Bảng Tổng Hợp URL & Cổng Kết Nối

| Dịch vụ | Địa chỉ URL truy cập | Mô tả |
| :--- | :--- | :--- |
| **Frontend UI** | [http://localhost:3000](http://localhost:3000) | Giao diện chính người dùng (Next.js) |
| **Backend API** | [http://localhost:3005/api](http://localhost:3005/api) | NestJS API chính |
| **API Swagger Docs** | [http://localhost:3005/api/docs](http://localhost:3005/api/docs) | Tài liệu mô tả các API endpoints |
| **FastAPI Service** | [http://localhost:5000/health](http://localhost:5000/health) | Kiểm tra trạng thái AI Service |
| **Database PostgreSQL** | `localhost:5432` | Cơ sở dữ liệu chính của hệ thống |

---

## 💬 Một số câu hỏi mẫu có thể test trên Chatbot
Sau khi toàn bộ dịch vụ đã khởi chạy thành công, bạn có thể truy cập [http://localhost:3000](http://localhost:3000), mở widget **AI Chat Assistant** và thử nghiệm bằng các câu hỏi sau:
1. *Khách hàng phàn nàn gì nhiều nhất về phòng 302? Có lỗi thiết bị nào lặp lại không?*
2. *Tóm tắt các phản hồi tiêu cực liên quan đến máy điều hòa phòng 104.*
3. *Khách hàng nói gì về thời gian check-in và thủ tục nhận phòng ở sảnh lobby?*
4. *Đề xuất hành động sửa chữa ưu tiên dựa trên các phàn nàn về điều hòa chảy nước của tuần qua.*
5. *Hãy soạn một thư xin lỗi khách hàng tên Nguyễn Văn An ở phòng 302 về sự cố điều hòa. Hãy nhớ tuân thủ rào cản tài chính nghiêm ngặt, chỉ xin lỗi và hứa khắc phục chứ tuyệt đối không tặng voucher hay bồi thường.*
