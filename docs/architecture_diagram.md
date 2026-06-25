# Sơ đồ Kiến trúc Hệ thống ReviewAI

Tài liệu này chứa các sơ đồ kiến trúc tổng quan của dự án **ReviewAI Tourism Intelligence Platform**. Để biết thêm chi tiết chuyên sâu về module AI, vui lòng tham khảo tài liệu [Kiến trúc Module AI (AI_ARCHITECTURE.md)](file:///Users/vuanh4569/Coding/VinUniEndTerm/C2-App-143/docs/AI_ARCHITECTURE.md).

---

## 1. Sơ đồ Kiến trúc Tổng thể (System Overview)

Sơ đồ mô tả cách Frontend giao tiếp với Backend Gateway (NestJS), cách luồng nghiệp vụ tương tác với FastAPI AI Service và cơ sở dữ liệu PostgreSQL (`pgvector`):

```mermaid
graph TB
    User([Người dùng / Quản lý]) --> UI[Frontend Layer<br/>React/Next.js App]
    UI -->|REST API & JWT| NestJS[Backend Gateway<br/>NestJS]
    NestJS -->|REST API /ai/*| FastAPI[AI Service Gateway<br/>FastAPI]
    
    subgraph AI Service [FastAPI AI Module]
        FastAPI --> Batch[Batch Analyzer<br/>Gemini Direct API]
        FastAPI --> Agent[Interactive Chatbot<br/>LangGraph Agent]
    end
    
    subgraph Data Layer [PostgreSQL Database]
        NestJS -->|CRUD & Auth| DB[(PostgreSQL)]
        Batch -->|Lưu kết quả phân tích & Cụm lỗi| DB
        Agent -->|Truy vấn dữ liệu quan hệ| DB
        Agent -->|Tìm kiếm ngữ nghĩa RAG| pgvector[(pgvector Extension)]
    end
```

---

## 2. Luồng xử lý của Chatbot Agent (LangGraph Flow)

Sơ đồ mô tả quy trình tiếp nhận và xử lý câu hỏi của người dùng qua các Node trong đồ thị LangGraph:

```mermaid
graph LR
    START((Start)) --> Query_Rewriter[Query Rewriter<br/>gpt-4o-mini]
    Query_Rewriter --> Classifier[Intent & Filter Classifier]
    Classifier --> Router{Phân loại Intent?}
    
    Router -->|GENERAL| Direct_Response[General Answer Node]
    Router -->|REVIEW/ASPECT| RAG_Retrieval[Hybrid Vector Search<br/>pgvector + Metadata]
    
    RAG_Retrieval --> Generator[Answer Generator Node]
    Generator --> Validator{Anti-Hallucination<br/>Validator}
    Direct_Response --> Validator
    
    Validator -->|Hợp lệ| END((End))
    Validator -->|Có bịa đặt| Fallback[Fallback Safe Answer]
    Fallback --> END
```

---

## 3. Thành phần và Công nghệ sử dụng

| Thành phần | Công nghệ chính | Mục đích |
| :--- | :--- | :--- |
| **Frontend** | React / Next.js 16 | Giao diện người dùng, tích hợp Widget Chat AI tương tác |
| **Backend Gateway** | NestJS | Quản lý xác thực JWT, định tuyến nghiệp vụ, khởi chạy batch job |
| **AI Service API** | FastAPI | Tích hợp các thư viện Python, quản lý luồng AI API |
| **Orchestration Agent** | LangGraph / LangChain | Xây dựng Chatbot dạng StateGraph đa bước, chống bịa đặt |
| **Database & Vector Store** | PostgreSQL + `pgvector` | Lưu trữ dữ liệu quan hệ và các vector nhúng (384 chiều, chỉ mục HNSW) |
| **Mô hình Embedding RAG** | `paraphrase-multilingual-MiniLM-L12-v2` | Sinh vector tương đồng 384 chiều (chạy local bằng CPU/GPU) |
| **Mô hình LLM chính** | GPT-4o-mini & Gemini 1.5/2.5 Flash | Viết lại câu hỏi, phân loại ý định, phân tích ABSA và gom cụm |
