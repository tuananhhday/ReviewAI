import pytest
from unittest.mock import patch
from src.agents.nodes.rag_agent import rag_agent


@pytest.mark.asyncio
async def test_rag_agent_evidence_limit():
    # Query specifying a limit (e.g. 5 negative reviews)
    state = {
        "query": "Cho tôi 5 review tiêu cực",
        "raw_query": "Cho tôi 5 review tiêu cực",
        "hotel_id": "1",
        "intent": "NEGATIVE_REVIEWS",
        "filters": {
            "sentiment": "negative",
            "rating_threshold": 6.5
        },
        "messages": [],
        "agent_path": [],
        "latency": {}
    }
    
    mock_reviews = [
        {
            "review_id": f"rev_{i}",
            "platform": "TripAdvisor",
            "rating": 2.0,
            "review_date": "2026-06-30",
            "review_text": f"Mẫu review tiêu cực thứ {i} phòng hơi ồn và check-in chậm.",
            "aspect": "Service.Staff",
            "sentiment": "negative",
            "score": 0.95
        } for i in range(5)
    ]
    
    with patch("src.services.db_service.DBService.hybrid_retrieval", return_value=mock_reviews):
        result = await rag_agent(state)
        
        # Check limit of 5 is enforced
        assert len(result["retrieved_reviews"]) <= 5
        assert len(result["evidence"]) <= 5
        assert "rag_agent" in result["agent_path"]
        
        # Verify evidence item format
        if result["evidence"]:
            item = result["evidence"][0]
            assert item["type"] == "review_quote"
            assert "review_id" in item
            assert "platform" in item
            assert "rating" in item
            assert "review_date" in item
            assert "quote" in item
            assert "score" in item
            assert item["source_table"] == "reviews"
            assert len(item["quote"]) <= 350


@pytest.mark.asyncio
async def test_rag_agent_no_data_fallback():
    # Requesting a non-existent hotel (returns empty list)
    state = {
        "query": "Cho tôi các review hôm qua",
        "raw_query": "Cho tôi các review hôm qua",
        "hotel_id": "999999",
        "intent": "NEGATIVE_REVIEWS",
        "filters": {},
        "messages": [],
        "agent_path": [],
        "latency": {}
    }
    
    with patch("src.services.db_service.DBService.hybrid_retrieval", return_value=[]):
        result = await rag_agent(state)
        
        # Must fallback and say not enough data
        assert result["draft_answer"] == "Chưa đủ dữ liệu để kết luận."
        assert result["response"] == "Chưa đủ dữ liệu để kết luận."
        assert result["evidence"] == []
        assert result["retrieved_reviews"] == []


@pytest.mark.asyncio
async def test_rag_agent_evidence_quotes_optimization():
    # If the intent is EVIDENCE_QUOTES, LLM is bypassed
    state = {
        "query": "Có review gốc không?",
        "raw_query": "Có review gốc không?",
        "hotel_id": "1",
        "intent": "EVIDENCE_QUOTES",
        "filters": {},
        "messages": [],
        "agent_path": [],
        "latency": {}
    }
    
    mock_reviews = [
        {
            "review_id": "rev_quote_1",
            "platform": "TripAdvisor",
            "rating": 8.0,
            "review_date": "2026-06-30",
            "review_text": "Phòng rất đẹp và sạch sẽ, nhân viên lễ tân thân thiện.",
            "aspect": "Room.Amenities",
            "sentiment": "positive",
            "score": 0.88
        }
    ]
    
    with patch("src.services.db_service.DBService.hybrid_retrieval", return_value=mock_reviews):
        result = await rag_agent(state)
        assert "Dưới đây là các đánh giá gốc trích xuất từ database:" in result["draft_answer"]
        assert "rag_agent" in result["agent_path"]
