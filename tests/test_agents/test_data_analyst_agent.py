import pytest
import time
from unittest.mock import patch
from src.agents.nodes.data_analyst_agent import data_analyst_agent


@pytest.mark.asyncio
async def test_data_analyst_agent_stats():
    state = {
        "hotel_id": "1",
        "intent": "REVIEW_COUNT",
        "filters": {
            "platform": "TripAdvisor",
            "time_filter": "hôm nay"
        },
        "messages": [],
        "agent_path": [],
        "latency": {}
    }
    
    mock_stats = {
        "total_reviews": 123,
        "average_rating": 8.45,
        "negative_count": 12,
        "positive_count": 98,
        "neutral_count": 13,
        "latest_review_date": "2026-06-30",
        "time_range_used": "2026-06-30 to 2026-06-30"
    }
    
    mock_breakdown = {
        "TripAdvisor": 123
    }
    
    with patch("src.services.db_service.DBService.get_review_stats", return_value=mock_stats), \
         patch("src.services.db_service.DBService.get_platform_breakdown", return_value=mock_breakdown):
        
        start_t = time.perf_counter()
        result = await data_analyst_agent(state)
        elapsed_ms = (time.perf_counter() - start_t) * 1000
        
        # Verify sub-500ms speed
        assert elapsed_ms < 500.0
        
        # Verify correct mappings
        assert result["stats"]["total_reviews"] == 123
        assert result["stats"]["average_rating"] == 8.45
        assert result["stats"]["platform_breakdown"]["TripAdvisor"] == 123
        
        # Verify evidence mapping
        assert len(result["evidence"]) == 2
        assert result["evidence"][0]["type"] == "stat"
        assert result["evidence"][0]["source_table"] == "reviews"
        assert result["evidence"][0]["metric"] == "total_reviews"
        assert result["evidence"][0]["value"] == 123
        
        # Verify response text format
        assert "**Tổng số đánh giá**: 123" in result["draft_answer"]
        assert "TripAdvisor: 123 review(s)" in result["draft_answer"]
        assert "data_analyst_agent" in result["agent_path"]


@pytest.mark.asyncio
async def test_data_analyst_agent_missing_hotel_id():
    state = {
        "hotel_id": None,
        "intent": "REVIEW_COUNT",
        "filters": {},
        "messages": [],
        "agent_path": [],
        "latency": {}
    }
    
    result = await data_analyst_agent(state)
    assert "Không xác định được mã khách sạn" in result["draft_answer"]
    assert result["stats"]["data_warning"] == "Missing hotel_id"
    assert result["evidence"] == []


@pytest.mark.asyncio
async def test_data_analyst_agent_no_data_warning():
    state = {
        "hotel_id": "1",
        "intent": "REVIEW_COUNT",
        "filters": {
            "time_filter": "hôm nay"
        },
        "messages": [],
        "agent_path": [],
        "latency": {}
    }
    
    mock_stats = {
        "total_reviews": 0,
        "average_rating": 0.0,
        "negative_count": 0,
        "positive_count": 0,
        "neutral_count": 0,
        "latest_review_date": None,
        "time_range_used": "2026-06-30 to 2026-06-30"
    }
    
    with patch("src.services.db_service.DBService.get_review_stats", return_value=mock_stats), \
         patch("src.services.db_service.DBService.get_platform_breakdown", return_value={}):
        
        result = await data_analyst_agent(state)
        
        # Validate correct text when no data is found
        assert result["draft_answer"] == "Khoảng thời gian này chưa có review mới."
        assert result["stats"]["data_warning"] == "No reviews found for selected criteria"
        assert result["evidence"] == []
