# Kiến trúc Module AI: ReviewAI Tourism Intelligence

Tài liệu này cung cấp chi tiết kỹ thuật chuyên sâu về kiến trúc hệ thống, luồng dữ liệu, Prompt Engineering, cơ chế Agentic Workflow (LangGraph) và giải pháp RAG của module AI trong nền tảng **ReviewAI Tourism Intelligence Platform**.

---

## 1. Tổng quan hệ thống AI (AI System Overview)

Module AI của ReviewAI được chia thành hai luồng chính độc lập nhưng tương tác chặt chẽ với cơ sở dữ liệu PostgreSQL:

1. **Luồng Phân tích Đánh giá Hàng loạt (Batch Review Analysis Pipeline)**: 
   * Xử lý song song các tác vụ làm sạch dữ liệu, ẩn danh hóa thông tin PII, phân tích cảm xúc khía cạnh (ABSA), gom cụm lỗi (Clustering) và tạo thư trả lời mẫu với rào cản tài chính nghiêm ngặt.
   * Chạy trực tiếp qua API Gemini (hoặc fallback).
2. **Luồng Trợ lý Chat tương tác (LangGraph Interactive Chatbot Agent)**:
   * Trợ lý ảo phục vụ ban quản lý khách sạn truy vấn dữ liệu vận hành.
   * Xử lý đa bước qua LangGraph (LangChain) kết hợp viết lại truy vấn (Query Rewriter), phân loại Intent, RAG lai (Hybrid Retrieval) qua PostgreSQL pgvector, và kiểm tra chống bịa đặt (Anti-Hallucination).

```mermaid
graph TB
    subgraph Frontend [Next.js Web UI]
        UI[React Components / AI Chat Widget]
    end

    subgraph Backend_Gateway [NestJS Backend API]
        API_Route[NestJS Controllers]
        Pipeline[Pipeline Service]
        EmbedService[Review Embeddings Service]
        DB_Postgres[(PostgreSQL + pgvector)]
    end

    subgraph AI_Service [FastAPI AI Service]
        main_py[FastAPI main.py]
        legacy_route[FastAPI routes.py]
        
        subgraph Path_A [Gemini Direct MVP Engine]
            Gemini_Client[Gemini Client / google-genai]
            PII_G[PII Guard Layer]
            ABSA_G[ABSA Engine]
            DBSCAN[DBSCAN Clustering]
            Smart_Reply[Smart Responder]
            JSON_DB[(analyzed_reviews.json)]
        end
        
        subgraph Path_B [LangGraph Chatbot Agent]
            LG_Graph[LangGraph StateGraph]
            Normalize_Q[Query Normalizer]
            Intent_Router[Intent & Filter Classifier]
            DB_S[DB Service Reader]
            Answer_Gen[LLM Answer Generator]
            Anti_Halluc[Anti-Hallucination Validator]
        end
    end

    %% Giao tiếp giữa các lớp
    UI -->|HTTP Requests| API_Route
    
    %% Luồng phân tích Batch Review
    Pipeline -->|POST /api/v1/ai/analyze-review-batch| legacy_route
    legacy_route --> PII_G
    legacy_route --> ABSA_G
    legacy_route --> DBSCAN
    legacy_route --> Smart_Reply
    
    %% Luồng đồng bộ Vector
    Pipeline -->|POST /api/v1/ai/embeddings| legacy_route
    legacy_route --> EmbedService
    EmbedService -->|Save Vector| DB_Postgres
    
    %% Luồng Chatbot
    UI -->|POST /api/chat| API_Route
    API_Route -->|POST /api/v1/chat| legacy_route
    legacy_route --> LG_Graph
    
    %% Database queries của Chatbot
    DB_S -->|Fetch Relational Data| DB_Postgres
    DB_S -->|Fallback| JSON_DB
    
    %% Kết nối APIs bên ngoài
    Gemini_Client -->|Gemini API| Gemini_Cloud(Gemini 1.5 / 2.5 Flash)
    Path_B -->|OpenAI API| OpenAI_Cloud(gpt-4o-mini)
```

---

## 2. Luồng Phân tích Batch (Batch Analysis Pipeline)

Tác vụ này được NestJS Backend kích hoạt để phân tích tập đánh giá của khách sạn. FastAPI nhận yêu cầu và điều phối qua 5 bước tuần tự:

```mermaid
flowchart TD
    Raw[Đánh giá thô] --> Clean[1. Chuẩn hóa & Làm sạch]
    Clean --> PIIGuard[2. Ẩn danh hóa PII]
    PIIGuard --> ABSA[3. Phân tích cảm xúc ABSA]
    ABSA --> DB_Insert[Lưu trữ đánh giá & khía cạnh]
    
    %% Gom cụm sự cố
    DB_Insert --> Extract_Errors[4a. Trích xuất lỗi vận hành]
    Extract_Errors --> Embed[4b. Tính Vector Embedding]
    Embed --> DBSCAN_Run[4c. Gom cụm lỗi DBSCAN]
    DBSCAN_Run --> Priority[4d. Tính điểm ưu tiên Priority Math]
    Priority --> DB_Save_Clusters[Lưu nhóm lỗi & Đề xuất]
    
    %% Soạn phản hồi
    DB_Insert --> Reply[5. Soạn thư phản hồi Smart Reply]
    Reply --> DB_Save_Replies[Lưu phản hồi & Gợi ý hành động]
```

### Chi tiết các tầng xử lý:

1. **Chuẩn hóa dữ liệu (Ingestion Layer)**:
   * Chuẩn hóa văn bản tiếng Việt sang dạng NFC (Unicode Normalization Form C).
   * Làm sạch khoảng trắng thừa và ký tự đặc biệt gây lỗi mô hình.
2. **Bảo vệ thông tin cá nhân (PII Guard Layer)**:
   * LLM kết hợp Regex phân tích văn bản để phát hiện và mã hóa các thực thể nhạy cảm:
     * Tên khách hàng, nhân viên $\rightarrow$ `[NAME_MASKED]`
     * Email, số điện thoại $\rightarrow$ `[CONTACT_MASKED]`
     * Số phòng thực tế $\rightarrow$ `[ROOM_MASKED]`
3. **Phân tích cảm xúc đa khía cạnh (ABSA Engine)**:
   * Hệ thống phân tích đánh giá theo 8 khía cạnh cốt lõi (Room, Food, Service, CheckIn, Location, Price/Value, Cleanliness, Amenities).
   * Sử dụng định dạng đầu ra cấu trúc cứng (Structured Outputs via Pydantic) để đảm bảo dữ liệu đầu ra khớp 100% với schema PostgreSQL.
4. **Gom cụm lỗi (Error Clustering) & Priority Math**:
   * **Trích xuất lỗi**: LLM lọc ra các lỗi vận hành chi tiết từ các review tiêu cực.
   * **Vector hóa**: Dùng mô hình Gemini `text-embedding-004` (fallback cục bộ Bag-of-Words) để chuyển đổi lỗi thành vector.
   * **Gom cụm DBSCAN**: Chạy thuật toán DBSCAN (độ tương đồng cosine, `eps=0.25`, `min_samples=1`) để phát hiện các sự cố lặp đi lặp lại.
   * **Priority Math**: Công thức tính toán mức độ ưu tiên khắc phục lỗi vận hành:
     $$Priority = Tần\ suất\ (Frequency) \times Mức\ độ\ tác\ động\ (Impact\ Score)$$
5. **Soạn phản hồi thông minh (Smart Reply & Financial Guardrails)**:
   * Tự động phản hồi theo ngôn ngữ và giọng điệu (lịch sự, đồng cảm).
   * **Rào cản tài chính (Financial Guardrail)**: Sử dụng các luật hướng dẫn nghiêm ngặt và bộ lọc Regex để loại bỏ toàn bộ các từ hứa hẹn bồi thường tiền bạc như: *đền bù, hoàn tiền, voucher, miễn phí, nâng hạng phòng, giảm giá*.

---

## 3. Trợ lý Chat tương tác (LangGraph Chatbot Agent)

Được phát triển trên nền tảng **LangGraph (LangChain)**, trợ lý ảo hoạt động như một máy trạng thái (StateGraph) có cấu trúc chặt chẽ để trả lời chính xác, tránh bịa đặt thông tin (Anti-hallucination).

```mermaid
graph TD
    Start((Bắt đầu)) --> Rewrite[1. Viết lại câu hỏi<br/>Query Rewriter]
    Rewrite --> Classify[2. Phân loại Intent & Bộ lọc<br/>Intent Classifier]
    Classify --> Route{Lựa chọn Intent}
    
    Route -->|GENERAL| Gen_General[Sinh câu trả lời trực tiếp]
    Route -->|REVIEW/ASPECT| Retrieval[3. Tìm kiếm lai<br/>Hybrid Retrieval]
    
    Retrieval --> DB_Read[Truy vấn DB PostgreSQL & pgvector]
    DB_Read --> Gen_Answer[4. Sinh phản hồi<br/>Answer Generator]
    
    Gen_Answer --> Validate{5. Kiểm định chống bịa đặt<br/>Anti-Hallucination}
    Gen_General --> Validate
    
    Validate -->|Đạt yêu cầu| End((Trả về người dùng))
    Validate -->|Không đạt| Fallback[Sinh phản hồi an sau / Từ chối]
    Fallback --> End
```

### Các bước hoạt động chi tiết của Agent:

1. **Viết lại câu hỏi (Query Rewriter Node)**:
   * Sử dụng `gpt-4o-mini` để chuyển đổi câu hỏi ngắn hoặc chứa các từ viết tắt chuyên ngành (ví dụ: *ks, rv, nv, phg*) thành một câu truy vấn đầy đủ ngữ cảnh độc lập.
   * Tự động tham chiếu lịch sử hội thoại 4 câu gần nhất để hiểu rõ ngữ cảnh của cuộc trò chuyện.
2. **Phân loại Intent & Trích xuất Bộ lọc (Classifier Node)**:
   * Phân loại đa ý định (Multi-intent) của người dùng thành các nhãn: `REVIEW_COUNT`, `NEGATIVE_REVIEWS`, `POSITIVE_ASPECTS`, `ASPECT_ANALYSIS`, `EVIDENCE_QUOTES`, `REVIEW_REPLY`, `COMPETITOR_COMPARISON`, `GENERAL`.
   * Trích xuất các trường siêu dữ liệu để tạo bộ lọc SQL: `aspect`, `platform`, `rating_threshold`, `reply_review_text`.
3. **Tìm kiếm lai kết hợp (Hybrid Retrieval Service)**:
   * Kết hợp hai luồng tìm kiếm:
     * **Tìm kiếm ngữ nghĩa (Semantic Search)**: Vector hóa câu hỏi qua mô hình local `paraphrase-multilingual-MiniLM-L12-v2` (384 chiều) và tìm các review tương tự trong PostgreSQL bằng toán tử khoảng cách cosine `<=>` của thư viện `pgvector`.
     * **Tìm kiếm từ khóa & siêu dữ liệu (Metadata filtering)**: Tạo câu lệnh SQL động để lọc chính xác theo các khía cạnh (Aspect), nền tảng (Platform), và điểm số (Rating).
4. **Sinh phản hồi (Answer Generator Node)**:
   * Áp dụng Prompt định dạng vai trò của trợ lý là **ReviewAI** - chuyên gia tư vấn quản trị vận hành cao cấp của khách sạn.
   * Cấm xưng hô kiểu lễ tân phục vụ khách đặt phòng ("Chào quý khách", "Kính chào quý khách" - trừ khi thực hiện intent `REVIEW_REPLY`).
5. **Kiểm tra chống bịa đặt (Anti-Hallucination Validator Node)**:
   * Sau khi LLM sinh phản hồi, Graph chuyển tiếp đến node thẩm định. Node này so khớp các dữ liệu, trích dẫn (Evidence Quotes) trong phản hồi của LLM với dữ liệu thô có trong Database Context.
   * Nếu phát hiện LLM tự ý chế tác số liệu hoặc bịa ra nội dung review của khách hàng $\rightarrow$ Node sẽ yêu cầu sinh lại hoặc chèn câu đính chính: *"Hiện tại hệ thống chưa tìm thấy văn bản review gốc phù hợp với yêu cầu này."*

---

## 4. Mô hình AI & Cấu hình Kỹ thuật (Models & System Configurations)

### 4.1. Danh mục Mô hình AI
| Nhiệm vụ | Mô hình chính | Cơ chế Fallback (nếu có) |
|---|---|---|
| **LLM Phân tích Batch (FastAPI)** | Gemini API (`gemini-1.5-flash` / `gemini-2.5-flash`) | Không |
| **LLM Chatbot Agent (LangGraph)** | OpenAI API (`gpt-4o-mini`) | Fallback tuần tự sang các nhà cung cấp khác |
| **Embedding phục vụ RAG** | **`paraphrase-multilingual-MiniLM-L12-v2`** (Local CPU/GPU, 384-dim) | Hàm băm Deterministic Hash Local (384-dim) |
| **Embedding phục vụ gom cụm** | Gemini API **`text-embedding-004`** (Cloud, 768-dim) | Bag-of-Words cục bộ (Local BoW Fallback) |

### 4.2. Cấu trúc Vector Database trong PostgreSQL (`pgvector`)
* Dữ liệu vector được lưu trữ trực tiếp trong PostgreSQL thông qua extension `pgvector` tại bảng `review_embeddings`:
  ```sql
  CREATE TABLE review_embeddings (
      id SERIAL PRIMARY KEY,
      review_id INTEGER REFERENCES reviews(id) ON DELETE CASCADE,
      embedding vector(384) NOT NULL,
      model_name VARCHAR(100) NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
  );
  ```
* **Chỉ mục tăng tốc (Vector Index)**: Dùng chỉ mục **HNSW (Hierarchical Navigable Small World)** với khoảng cách Cosine để tối ưu hóa tốc độ tìm kiếm tương đồng trên tập dữ liệu lớn:
  ```sql
  CREATE INDEX ON review_embeddings USING hnsw (embedding vector_cosine_ops);
  ```
