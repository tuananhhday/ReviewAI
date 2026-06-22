import pytest
from unittest.mock import AsyncMock, patch

from src.services.chatbot_pipeline import ChatbotPipelineService, IntentFilterOutput
from src.services.db_service import DBService


@pytest.mark.asyncio
async def test_normalize_query_vietnamese_typo():
    """Kiểm tra normalize_query tự động sửa lỗi gõ/chính tả tiếng Việt."""
    raw_query = "lấy cho tôi 1 đnáh đánh bề dịch vụ phòng như anfo"
    normalized = await ChatbotPipelineService.normalize_query(raw_query)
    
    assert "đánh giá" in normalized or "dịch vụ" in normalized
    assert "anfo" not in normalized


@pytest.mark.asyncio
async def test_detect_intent_and_filters():
    """Kiểm tra detect_intent_and_filters phân loại chính xác intent."""
    query = "đánh giá xấu nhất về đồ ăn sáng của khách sạn này là gì"
    intent_filters = await ChatbotPipelineService.detect_intent_and_filters(query)
    
    # Check that rule-based or LLM returns correct intent and aspect
    assert intent_filters.intent in ["NEGATIVE_REVIEWS", "ASPECT_ANALYSIS", "EVIDENCE_QUOTES"]
    if intent_filters.intent == "ASPECT_ANALYSIS":
        assert intent_filters.aspect == "Food.Beverage"


def test_build_grounded_context():
    """Kiểm tra build_grounded_context tạo context có cấu trúc chính xác."""
    db_data = {
        "totalReviews": 150,
        "analyzedReviews": 120,
        "averageRating": 8.5
    }
    intent_filters = IntentFilterOutput(intent="REVIEW_COUNT")
    context = ChatbotPipelineService.build_grounded_context(db_data, intent_filters, "Hotel Name: Vinpearl Resort")
    
    assert "Vinpearl Resort" in context
    assert "Total Reviews" in context or "Tổng số review: 150" in context
    assert "120" in context
    assert "8.5" in context


def test_anti_hallucination_validator_stats():
    """Kiểm tra anti-hallucination validator chặn câu trả lời có chứa số liệu bịa đặt."""
    # Context says total is 150 and avg is 8.5
    db_data = {
        "totalReviews": 150,
        "analyzedReviews": 120,
        "averageRating": 8.5
    }
    
    # 1. Answer has correct numbers -> Should pass
    valid_answer = "Khách sạn có tổng cộng 150 đánh giá với điểm trung bình là 8.5."
    passed, err = ChatbotPipelineService.validate_output(valid_answer, db_data, "REVIEW_COUNT")
    assert passed is True
    assert err is None
    
    # 2. Answer has fake numbers -> Should fail
    invalid_answer = "Khách sạn có tổng cộng 300 đánh giá với điểm trung bình là 9.5."
    passed, err = ChatbotPipelineService.validate_output(invalid_answer, db_data, "REVIEW_COUNT")
    assert passed is False
    assert "300" in err or "9.5" in err


def test_anti_hallucination_validator_quotes():
    """Kiểm tra anti-hallucination validator chặn trích dẫn review gốc không tồn tại."""
    db_data = {
        "reviews": [
            {
                "review_id": "1",
                "review_text": "Phòng ở đây rất bẩn và cách âm kém.",
                "rating": 4.0,
                "platform": "Booking",
                "review_date": "2026-06-15"
            }
        ]
    }
    
    # 1. Correct quote -> Should pass
    valid_answer = 'Khách phàn nàn: "Phòng ở đây rất bẩn và cách âm kém."'
    passed, err = ChatbotPipelineService.validate_output(valid_answer, db_data, "EVIDENCE_QUOTES")
    assert passed is True
    
    # 2. Hallucinated quote -> Should fail
    invalid_answer = 'Khách nhận xét: "Phòng hôi thối và nhân viên ăn cắp tiền."'
    passed, err = ChatbotPipelineService.validate_output(invalid_answer, db_data, "EVIDENCE_QUOTES")
    assert passed is False
    assert "Phòng hôi thối" in err or "ăn cắp" in err


@pytest.mark.asyncio
async def test_end_to_end_pipeline_with_mock_db(client):
    """Kiểm thử tích hợp endpoint /api/v1/chat đi qua 9 bước."""
    payload = {
        "message": "ks này có bao nhiêu đánh giá và điểm rating mấy",
        "context": "Hotel Name: Resort Danang 999",
        "hotel_id": "test_resort_danang_999"
    }
    
    response = await client.post("/api/v1/chat", json=payload)
    assert response.status_code == 200
    
    data = response.json()
    assert "response" in data
    assert "analysis" in data
    # Ensure strict persona: No public customer greeting in internal dashboard chat
    assert "Chào Quý khách" not in data["response"]
    assert "Kính gửi" not in data["response"]
