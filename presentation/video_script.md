# 🎬 Kịch Bản Video Demo 3 Phút: ReviewAI Tourism Intelligence Platform

> **Thông tin kịch bản:**
> - **Thời lượng mục tiêu:** 3 phút (180 giây).
> - **Tốc độ đọc khuyến nghị:** ~130-140 từ/phút (Ngắt nghỉ rõ ràng, tự tin, chuyên nghiệp).
> - **Tổng số từ lời thoại:** ~390 từ.
> - **Mục tiêu chính:** Show luồng dữ liệu end-to-end từ lúc nhập feedback thô, xử lý qua AI Pipeline, hiển thị báo cáo phân tích lỗi, đến tương tác với AI Assistant để phản hồi khách hàng an toàn.

---

## 📊 Bảng Phân Cảnh Chi Tiết

| Thời gian | 🖥️ Hình ảnh hiển thị (Screen Actions) | 🎙️ Lời thoại chi tiết (Voiceover) | 💡 Điểm cần nhấn mạnh (Focus) |
| :--- | :--- | :--- | :--- |
| **0:00 - 0:25** *(25s)* | - Mở đầu với slide tiêu đề **ReviewAI - Tourism Intelligence Platform**.<br>- Chuyển sang màn hình **Dashboard chính** của Next.js với các biểu đồ trực quan về cảm xúc khách hàng (Sentiment), xu hướng lỗi. | "Xin chào các bạn. Đối với ngành dịch vụ khách sạn và resort cao cấp, phản hồi của khách hàng là mỏ vàng thông tin. Nhưng làm sao để xử lý hàng ngàn review đa ngôn ngữ, phát hiện lỗi vận hành và phản hồi khách hàng một cách nhanh chóng và an toàn? Đó là lý do chúng tôi xây dựng **ReviewAI** - Nền tảng phân tích phản hồi du lịch thông minh." | - Giọng điệu hào hứng, chuyên nghiệp.<br>- Làm nổi bật vấn đề nhức nhối của vận hành khách sạn. |
| **0:25 - 1:05** *(40s)* | - Di chuyển tới màn hình **Import Reviews**.<br>- Thực hiện upload file `reviews_sample.json` hoặc `.csv`.<br>- Hệ thống chạy loading bar và hiển thị kết quả xử lý thành công.<br>- Click vào một review thô để hiện chi tiết: Unicode được chuẩn hóa, phát hiện ngôn ngữ, và lớp **PII Guard** ẩn danh hóa thông tin nhạy cảm (như che tên khách thành `[NAME]`, số phòng thành `[ROOM_NUM]`). | "Bắt đầu với luồng dữ liệu đầu vào. ReviewAI cho phép import trực tiếp danh sách review đa ngôn ngữ. Ngay lập tức, **AI Ingestion Pipeline** sẽ thực hiện chuẩn hóa Unicode, nhận diện ngôn ngữ và kích hoạt lớp **PII Guard** để tự động ẩn danh hóa các thông tin nhạy cảm của khách hàng như tên hay số phòng bằng AI NER kết hợp Regex, bảo vệ tuyệt đối quyền riêng tư." | - Thao tác mượt mà lúc upload file.<br>- Chỉ rõ phần văn bản đã được ẩn danh (masking). |
| **1:05 - 1:40** *(35s)* | - Click chọn màn hình **AI Analysis** và **Recurring Issues** (Lỗi lặp lại).<br>- Show bảng gom cụm lỗi (Issue Clusters) được phân tích bởi thuật toán DBSCAN.<br>- Di chuột vào cột **Priority** chỉ công thức: `Priority = Frequency × Impact` để tìm ra lỗi nghiêm trọng nhất cần khắc phục ngay. | "Tiếp theo, hệ thống áp dụng phân tích khía cạnh cảm xúc ABSA và chạy thuật toán gom cụm **DBSCAN** để trích xuất các lỗi vận hành lặp lại. Thay vì đọc thủ công, nhà quản lý sẽ thấy ngay các cụm lỗi được xếp hạng ưu tiên theo công thức: Tần suất nhân với Mức độ ảnh hưởng. Nhờ đó, resort biết chính xác đâu là vấn đề cần sửa chữa ngay lập tức." | - Nhấn mạnh tính thực tế của thuật toán gom cụm lỗi và công thức xếp hạng ưu tiên (Priority). |
| **1:40 - 2:20** *(40s)* | - Mở widget **AI Chat Assistant** ở góc màn hình.<br>- Gõ câu hỏi: *"Các khách hàng phàn nàn gì về hệ thống điều hòa tại phòng?"*<br>- Chatbot phản hồi cực nhanh, kèm theo trích dẫn các review liên quan nhờ công nghệ **pgvector Semantic Search** (tìm kiếm tương đồng cosine index HNSW trong PostgreSQL). | "Để tương tác sâu hơn với dữ liệu, ReviewAI cung cấp trợ lý ảo thông minh. Khi tôi hỏi về lỗi điều hòa, AI Agent sử dụng **pgvector Semantic Search** trên PostgreSQL để truy vấn ngữ cảnh và đưa ra câu trả lời chính xác, giúp chúng ta không bỏ sót bất kỳ chi tiết phản ánh nào." | - Show rõ câu trả lời của Chatbot có độ chính xác cao và liên kết trực tiếp tới các review gốc. |
| **2:20 - 2:45** *(25s)* | - Trên màn hình Chatbot, click yêu cầu AI sinh thư xin lỗi khách hàng.<br>- AI tạo ra thư phản hồi tiếng Anh/Việt chuyên nghiệp.<br>- Highlight dòng chữ thông báo hệ thống đã chạy lớp **Financial Guardrail** & **Self-Correction Layer** để ngăn chặn việc LLM tự ý cam kết đền bù tiền mặt hay nâng hạng phòng miễn phí. | "Đặc biệt, khi soạn thảo thư trả lời khách hàng, **Smart Responder** được trang bị lớp tự sửa lỗi **Self-Correction Layer** và rào cản tài chính nghiêm ngặt. Hệ thống sẽ tự động quét, loại bỏ các cam kết đền bù tài chính như voucher hay hoàn tiền tự phát, đảm bảo quy trình phản hồi luôn an toàn và đúng chuẩn mực thương hiệu." | - Giải thích ngắn gọn cách hoạt động của lớp Self-Correction khi phát hiện từ khóa nhạy cảm. |
| **2:45 - 3:00** *(15s)* | - Trở lại màn hình Dashboard chính.<br>- Hiển thị thông điệp kết thúc video kèm logo dự án. | "Đồng bộ, an toàn và tối ưu vận hành. **ReviewAI** giúp nâng tầm trải nghiệm du lịch bằng trí tuệ nhân tạo. Cảm ơn các bạn đã lắng nghe!" | - Kết bài súc tích, ấn tượng. |

---

## 🛠️ Hướng Dẫn Quay Video Demo Thành Công

1. **Chuẩn bị môi trường chạy thật trước khi quay:**
   - Đảm bảo Backend FastAPI (`uvicorn src.main:app --port 5000`) và NestJS (`npm run start:dev`) đang hoạt động trơn tru.
   - Seed đầy đủ dữ liệu mẫu qua `npm run seed:demo` để Next.js dashboard hiển thị đầy đủ biểu đồ lung linh nhất.
   
2. **Kỹ thuật quay màn hình (Screen Recording):**
   - Sử dụng các công cụ như Loom, OBS Studio, hoặc Camtasia. Quay ở độ phân giải tối thiểu 1080p.
   - Nên zoom cận cảnh (zoom in ~110-120%) vào các vùng giao diện quan trọng như phần hiển thị văn bản sau khi PII Guard che thông tin nhạy cảm, hay vùng Chat Assistant để người xem dễ theo dõi trên thiết bị di động.
   
3. **Mẹo thu âm giọng nói:**
   - Sử dụng mic thu âm tốt, hạn chế tiếng ồn nền (noise).
   - Hãy nói với giọng tự nhiên, có điểm nhấn vào các keyword kỹ thuật chính: **DBSCAN**, **pgvector**, **ABSA**, **PII Guard**, **Financial Guardrails**.
