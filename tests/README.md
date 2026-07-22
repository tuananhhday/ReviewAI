# Hướng dẫn Chạy Test và Benchmark cho Multi-Agent Chatbot

Tài liệu này hướng dẫn cách chạy bộ kiểm thử (unit tests/integration tests) và đo hiệu năng (latency benchmark) cho hệ thống chatbot Multi-Agent.

---

## 1. Chạy các bài Test của Python Chatbot (FastAPI)

### Cài đặt môi trường
Đảm bảo đã kích hoạt thư viện ảo và cài đặt đầy đủ dependencies:
```bash
# Kích hoạt virtual environment
.venv\Scripts\activate

# Cài đặt thư viện kiểm thử nếu cần
pip install pytest pytest-asyncio httpx
```

### Chạy toàn bộ Unit & Integration tests
Chạy lệnh pytest từ thư mục gốc của dự án:
```bash
python -m pytest tests/ -v
```

### Chạy riêng các bài kiểm thử mới cho Multi-Agent
```bash
# Kiểm thử chi tiết từng Agent (Guardrail, Router, RAG, Analyst, Validation)
python -m pytest tests/test_agents/test_multi_agent_comprehensive.py -v

# Kiểm thử tích hợp Endpoint API (/api/v1/chat/multi-agent)
python -m pytest tests/test_api/test_multi_agent_integration.py -v
```

---

## 2. Chạy Benchmark Đo Hiệu Năng (Latency)

Chúng tôi đã thiết kế một script benchmark chuyên dụng đo lường latency của 10 câu hỏi mẫu đại diện cho tất cả các intent phổ biến của người quản lý khách sạn:
- **Greeting & General Info**: Đo lường các câu chào hỏi, thông tin chung (yêu cầu không gọi LLM/DB, <500ms).
- **Thống kê (SQL-only)**: Đo lường các thống kê số lượng đánh giá, platform, phân bổ điểm số (yêu cầu không gọi LLM, <1000ms).
- **Phân tích RAG & LLM**: Phân tích khía cạnh, phản hồi tiêu cực, trích dẫn bằng chứng gốc.

### Lệnh chạy Benchmark
Để chạy benchmark đo đạc cục bộ dưới dạng cô lập logic (sử dụng mocked DB/LLM):
```bash
python -m pytest scratch/benchmark_multi_agent.py -v -s
```

Kết quả chi tiết đo đạc (bao gồm thời gian chạy từng Agent) sẽ được in ra console và lưu giữ tại [scratch/benchmark_results.txt](file:///f:/PJBuild/C2-App-143/scratch/benchmark_results.txt).

---

## 3. Kiểm thử phía Backend Integration (NestJS)

Dự án NestJS Gateway tích hợp chặt chẽ với API mới của Multi-Agent Chatbot.

### Biên dịch / Build kiểm tra lỗi
Để kiểm tra xem NestJS có bị lỗi biên dịch hoặc kiểu dữ liệu DTO/Service hay không, chạy lệnh build tại thư mục `backend`:
```bash
cd backend
npm run build
```
Lệnh biên dịch thành công chứng minh code NestJS đã được tích hợp đúng DTO và DTO Validation.
