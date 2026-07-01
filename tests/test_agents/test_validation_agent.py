import pytest
from src.agents.nodes.validation_agent import validation_agent


@pytest.mark.asyncio
async def test_validation_agent_empty_evidence():
    # If NEGATIVE_REVIEWS intent has no evidence
    state = {
        "intent": "NEGATIVE_REVIEWS",
        "evidence": [],
        "draft_answer": "Có nhiều review chê thái độ nhân viên.",
        "retrieved_reviews": [],
        "agent_path": [],
        "latency": {}
    }
    
    result = await validation_agent(state)
    assert result["validation_passed"] is False
    assert result["confidence_score"] == 0.0
    assert "Không tìm thấy evidence phù hợp" in result["validation_warnings"]
    assert "chưa tìm thấy đủ dữ liệu" in result["final_answer"]


@pytest.mark.asyncio
async def test_validation_agent_fake_quote_filtering():
    # If a quote in evidence does not match retrieved reviews text
    state = {
        "intent": "NEGATIVE_REVIEWS",
        "retrieved_reviews": [
            {
                "review_id": "1",
                "review_text": "Phòng ốc hơi cũ nhưng sạch sẽ."
            }
        ],
        "evidence": [
            {
                "type": "review_quote",
                "review_id": "1",
                "quote": "Bịa đặt: phòng bị gián bò khắp nơi."  # fake quote!
            },
            {
                "type": "review_quote",
                "review_id": "1",
                "quote": "Phòng ốc hơi cũ"  # valid quote
            }
        ],
        "draft_answer": "Phòng ốc hơi cũ.",
        "agent_path": [],
        "latency": {}
    }
    
    result = await validation_agent(state)
    
    # Fake quote should be removed, valid quote should be kept!
    assert len(result["evidence"]) == 1
    assert result["evidence"][0]["quote"] == "Phòng ốc hơi cũ"
    assert any("Loại bỏ review quote giả mạo" in w for w in result["validation_warnings"])


@pytest.mark.asyncio
async def test_validation_agent_missing_stats():
    # REVIEW_COUNT intent missing stats
    state = {
        "intent": "REVIEW_COUNT",
        "stats": {},
        "draft_answer": "Khách sạn có 123 reviews.",
        "agent_path": [],
        "latency": {}
    }
    
    result = await validation_agent(state)
    assert result["validation_passed"] is False
    assert "Thiếu số liệu thống kê trong stats" in result["validation_warnings"]


@pytest.mark.asyncio
async def test_validation_agent_unauthorized_compensation():
    # Promises refund without policy in query
    state = {
        "query": "Hãy soạn mẫu trả lời cho review phàn nàn check-in chậm",
        "intent": "REVIEW_REPLY",
        "draft_answer": "Chúng tôi vô cùng xin lỗi và xin phép được bồi thường một voucher giảm giá 50%.",
        "evidence": [
            {
                "type": "review_quote",
                "review_id": "1",
                "quote": "check-in chậm"
            }
        ],
        "retrieved_reviews": [
            {
                "review_id": "1",
                "review_text": "Khách sạn bắt chờ check-in chậm."
            }
        ],
        "agent_path": [],
        "latency": {}
    }
    
    result = await validation_agent(state)
    assert result["validation_passed"] is False
    assert "Hứa hẹn bồi thường/voucher trái chính sách" in result["validation_warnings"]
