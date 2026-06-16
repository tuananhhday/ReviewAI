import pytest
import re
from src.main import COMPENSATION_PATTERN

@pytest.mark.asyncio
async def test_health_check(client):
    """Kiểm tra health endpoint để đảm bảo server chạy bình thường."""
    response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["app"] == "ReviewMind AI Server"
    assert data["status"] == "ok"


@pytest.mark.asyncio
async def test_reviewmind_end_to_end_pipeline(client):
    """
    Kiểm thử tích hợp End-to-End cho 3 Endpoints cốt lõi của ReviewMind MVP v3.0:
    1. POST /api/v1/reviews/analyze (PII Guard + ABSA structured output)
    2. GET /api/v1/issues/{hotel_id} (Embedding + DBSCAN + Priority Math)
    3. POST /api/v1/replies/suggest (Smart Reply + Financial Guardrails)
    """
    hotel_id = "test_resort_danang_999"
    
    # Payload giả lập chứa 2 review thực tế có thông tin nhạy cảm và các khía cạnh khác nhau
    reviews_payload = {
        "hotel_id": hotel_id,
        "reviews": [
            {
                "review_id": "rev_test_001",
                "platform": "Booking",
                "rating": 2.5,
                "review_text": "Phòng số 402 ở đây cách âm quá tệ! Tôi không thể ngủ nổi vì tiếng ồn điều hòa từ phòng bên cạnh kêu rất to. Tuy nhiên vị trí ngay bãi biển rất đẹp và bạn nhân viên dọn phòng tên Nguyễn Văn An rất nhiệt tình hỗ trợ. Số điện thoại của tôi là 0912345678 nếu quản lý muốn gọi lại hỏi thêm."
            },
            {
                "review_id": "rev_test_002",
                "platform": "TripAdvisor",
                "rating": 2.0,
                "review_text": "Chúng tôi đã phải chờ check-in hơn 1 tiếng đồng hồ ở sảnh. Lễ tân giải quyết thủ tục quá lề mề, không một lời xin lỗi. Đồ ăn buffet sáng nguội lạnh và nghèo nàn, không xứng đáng số tiền 4 triệu một đêm."
            }
        ]
    }

    # =====================================================================
    # TEST ENDPOINT 1: Phân tích review thời gian thực & PII Guard
    # =====================================================================
    response = await client.post("/api/v1/reviews/analyze", json=reviews_payload)
    assert response.status_code == 200
    
    result_data = response.json()
    assert result_data["hotel_id"] == hotel_id
    assert len(result_data["results"]) == 2
    
    # Kiểm tra PII Guard Layer che dấu số điện thoại, số phòng và tên riêng
    res1 = result_data["results"][0]
    assert "402" not in res1["anonymized_text"]
    assert "Nguyễn Văn An" not in res1["anonymized_text"]
    assert "0912345678" not in res1["anonymized_text"]
    assert "[ROOM_MASKED]" in res1["anonymized_text"]
    assert "[NAME_MASKED]" in res1["anonymized_text"]
    assert "[PHONE_MASKED]" in res1["anonymized_text"]
    
    # Kiểm tra ABSA Engine 8 khía cạnh
    assert len(res1["aspects"]) == 8
    
    for aspect in res1["aspects"]:
        assert aspect["aspect"] in [
            "Room.Amenities", "Food.Beverage", "Service.Staff", "Facilities.Activities",
            "Location.Transportation", "Value", "Cleanliness.Security", "CheckIn.CheckOut"
        ]
        assert aspect["sentiment"] in ["Positive", "Negative", "Not Mentioned"]
        assert -1.0 <= aspect["score"] <= 1.0
        
        # Đảm bảo có evidence nguyên văn nếu khía cạnh được đề cập
        if aspect["sentiment"] != "Not Mentioned":
            assert aspect["evidence"] is not None
            # evidence phải thực tế tồn tại trong text
            assert (aspect["evidence"] in res1["anonymized_text"]) or (aspect["evidence"] in res1["original_text"])
        else:
            assert aspect["score"] == 0.0
            assert aspect["evidence"] is None

    # =====================================================================
    # TEST ENDPOINT 2: Gom cụm lỗi thực tế & Math Priority
    # =====================================================================
    response = await client.get(f"/api/v1/issues/{hotel_id}")
    assert response.status_code == 200
    issues_data = response.json()
    
    assert issues_data["hotel_id"] == hotel_id
    assert len(issues_data["clusters"]) >= 1  # Phải nhận diện và gom tối thiểu 1 cụm lỗi từ 2 reviews tiêu cực trên
    
    for cluster in issues_data["clusters"]:
        assert "cluster_id" in cluster
        assert "cluster_name" in cluster
        assert cluster["frequency"] >= 1
        assert cluster["average_impact"] >= 1.0
        assert cluster["priority_score"] == round(cluster["frequency"] * cluster["average_impact"], 2)
        assert len(cluster["items"]) >= 1
        
        # Kiểm tra tính hợp lệ của items trong cụm
        for item in cluster["items"]:
            assert "review_id" in item
            assert "aspect" in item
            assert "evidence" in item
            assert "score" in item
            assert item["score"] < 0  # Chỉ chứa các lỗi tiêu cực

    # =====================================================================
    # TEST ENDPOINT 3: Đề xuất phản hồi thông cảm & Chốt bảo mật tài chính
    # =====================================================================
    reply_payload = {
        "review_id": "rev_test_001",
        "tone": "empathetic",
        "language": "vi"
    }
    response = await client.post("/api/v1/replies/suggest", json=reply_payload)
    assert response.status_code == 200
    
    reply_data = response.json()
    assert reply_data["review_id"] == "rev_test_001"
    assert reply_data["tone"] == "empathetic"
    assert reply_data["language"] == "vi"
    assert "suggested_reply" in reply_data
    assert reply_data["guardrail_passed"] is True
    
    # Kiểm định nghiêm ngặt chốt bảo mật tài chính bằng Regex
    suggested_text = reply_data["suggested_reply"]
    assert not bool(COMPENSATION_PATTERN.search(suggested_text)), \
        f"Phát hiện vi phạm quy tắc đền bù tài chính trong thư trả lời: {suggested_text}"
        
    # Thử yêu cầu với review_id không tồn tại để kiểm tra lỗi 404
    response_404 = await client.post("/api/v1/replies/suggest", json={
        "review_id": "non_existent_id",
        "tone": "professional",
        "language": "en"
    })
    assert response_404.status_code == 404



@pytest.mark.asyncio
async def test_import_reviews_file(client):
    """
    Kiểm thử API import reviews từ file CSV/Excel:
    1. Import thành công với file CSV hợp lệ (các cột chuẩn).
    2. Import thất bại (HTTP 400) với file CSV thiếu cột bắt buộc.
    3. Import thất bại (HTTP 400) với file không đúng định dạng.
    """
    # 1. Trường hợp file CSV hợp lệ
    csv_content = (
        "platform,hotel_name,rating,date,language,author,review_text,url\n"
        "Booking,Test Resort Import,2.0,2026-06-15,vi,Bùi Minh Tuấn,Phòng 502 ở đây quá bẩn và máy lạnh bị hỏng kêu rất to.,http://example.com/rev1\n"
    )
    
    files = {"file": ("reviews.csv", csv_content, "text/csv")}
    response = await client.post("/api/v1/reviews/import", files=files)
    assert response.status_code == 200
    
    data = response.json()
    assert "Import thành công" in data["message"]
    assert data["hotel_id"] == "test_resort_import"
    assert data["imported_count"] == 1
    assert len(data["results"]) == 1
    
    # Xác minh AI Pipeline hoạt động trong quá trình import (PII Masking và ABSA)
    result = data["results"][0]
    assert "502" not in result["anonymized_text"]
    assert "[ROOM_MASKED]" in result["anonymized_text"]
    assert len(result["aspects"]) == 8
    
    # 2. Trường hợp file CSV thiếu cột bắt buộc (ví dụ thiếu cột 'review_text')
    invalid_csv_content = (
        "platform,hotel_name,rating,date,language,author,url\n"
        "Booking,Test Resort Import,2.0,2026-06-15,vi,Bùi Minh Tuấn,http://example.com/rev1\n"
    )
    files_invalid = {"file": ("reviews_invalid.csv", invalid_csv_content, "text/csv")}
    response_invalid = await client.post("/api/v1/reviews/import", files=files_invalid)
    assert response_invalid.status_code == 400
    assert "Thiếu các cột bắt buộc" in response_invalid.json()["detail"]
    
    # 3. Trường hợp file sai định dạng (ví dụ tệp văn bản .txt)
    files_txt = {"file": ("reviews.txt", "some plain text content", "text/plain")}
    response_txt = await client.post("/api/v1/reviews/import", files=files_txt)
    assert response_txt.status_code == 400
    assert "Định dạng tệp không được hỗ trợ" in response_txt.json()["detail"]

