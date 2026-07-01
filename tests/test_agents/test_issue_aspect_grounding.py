from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from src.agents.nodes.intent_router_agent import rule_based_router
from src.agents.nodes.issue_agent import issue_agent


@pytest.mark.parametrize(
    ("query", "expected_aspect"),
    [
        ("Về vấn đề nhân viên tôi cần cải thiện thế nào", "Service.Staff"),
        ("Tôi cần làm gì để cải thiện vấn đề phòng ở", "Room.Amenities"),
        ("Nhân viên lễ tân phục vụ thế nào?", "Service.Staff"),
    ],
)
def test_router_preserves_aspect_for_action_queries(query, expected_aspect):
    result = rule_based_router(query, has_history=False)

    assert result is not None
    assert result["filters"]["aspect"] == expected_aspect
    if "cải thiện" in query:
        assert result["intent"] == "ACTION_RECOMMENDATION"


@pytest.mark.asyncio
async def test_issue_agent_returns_grounded_staff_recommendation_without_llm():
    clusters = [
        {
            "cluster_name": "Vệ sinh phòng chưa tốt",
            "review_count": 692,
            "severity_level": "high",
            "priority_score": 8.4,
            "cluster_summary": "Phòng chưa sạch",
        },
        {
            "cluster_name": "Dịch vụ nhân viên chưa ổn định",
            "review_count": 1599,
            "severity_level": "medium",
            "priority_score": 7.9,
            "cluster_summary": "Khách phàn nàn về thái độ phục vụ",
        },
    ]
    reviews = [
        {
            "review_id": 72869,
            "review_text": "The front desk girl was extremely rude.",
            "platform": "TripAdvisor",
            "rating": 2.0,
            "review_date": "2012-12-19",
        }
    ]
    llm = MagicMock()
    llm.ainvoke = AsyncMock(side_effect=AssertionError("aspect-specific action must not call LLM"))
    state = {
        "hotel_id": "1",
        "query": "Về vấn đề nhân viên tôi cần cải thiện thế nào",
        "raw_query": "Về vấn đề nhân viên tôi cần cải thiện thế nào",
        "intent": "ACTION_RECOMMENDATION",
        "filters": {"aspect": "Service.Staff"},
        "messages": [],
        "agent_path": [],
        "latency": {},
    }

    with (
        patch("src.agents.nodes.issue_agent.DBService.get_issue_clusters", return_value=clusters),
        patch("src.agents.nodes.issue_agent.DBService.hybrid_retrieval", return_value=reviews) as retrieval,
        patch("src.agents.nodes.issue_agent.get_llm", return_value=llm) as get_llm,
    ):
        result = await issue_agent(state)

    assert "Chưa đủ dữ liệu" not in result["final_answer"]
    assert "Dịch vụ nhân viên chưa ổn định" in result["final_answer"]
    assert "1599 phản ánh" in result["final_answer"]
    assert "Vệ sinh phòng chưa tốt" not in result["final_answer"]
    assert "72869" in result["final_answer"]
    assert result["retrieved_reviews"] == reviews
    assert result["issues"][0]["owner_department"].startswith("Front Office")
    assert retrieval.call_args.kwargs["aspect"] == "Service.Staff"
    get_llm.assert_not_called()
