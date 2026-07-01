import pytest
from src.agents.nodes.intent_router_agent import intent_router_agent, rule_based_router


def test_rule_based_router_direct():
    # 10 popular queries tested directly
    popular_cases = [
        ("Tóm tắt nhanh hôm nay", "SUMMARY_TODAY"),
        ("Có bao nhiêu review?", "REVIEW_COUNT"),
        ("Khách chê gì nhiều nhất?", "NEGATIVE_REVIEWS"),
        ("Cho tôi 5 review tiêu cực", "NEGATIVE_REVIEWS"),
        ("Khách khen gì?", "POSITIVE_ASPECTS"),
        ("Phân tích về phòng", "ASPECT_ANALYSIS"),
        ("Có review gốc không?", "EVIDENCE_QUOTES"),
        ("Soạn phản hồi cho review này", "REVIEW_REPLY"),
        ("So sánh với đối thủ", "COMPETITOR_COMPARISON"),
        ("Nên xử lý gì trước?", "ACTION_RECOMMENDATION")
    ]
    
    for query, expected_intent in popular_cases:
        res = rule_based_router(query, has_history=False)
        assert res is not None, f"Failed rule-based match for: {query}"
        assert res["intent"] == expected_intent
        assert res["confidence"] == 1.0
        
        # Test basic filters
        if expected_intent == "NEGATIVE_REVIEWS":
            assert res["filters"]["sentiment"] == "negative"
        elif expected_intent == "POSITIVE_ASPECTS":
            assert res["filters"]["sentiment"] == "positive"
        elif expected_intent == "ASPECT_ANALYSIS":
            assert res["filters"]["aspect"] == "Room.Amenities"


@pytest.mark.asyncio
async def test_intent_router_popular_queries_node():
    # Verify the actual node execution runs rule-based instantly for popular queries
    popular_queries = [
        "tổng số đánh giá trên TripAdvisor là bao nhiêu?",
        "khách chê gì nhiều nhất tuần này?",
        "cho xem review gốc",
        "soạn phản hồi cho review này: phòng rất đẹp",
        "hôm nay khách nói gì",
        "cần cải thiện gì"
    ]
    
    for q in popular_queries:
        state = {
            "query": q,
            "raw_query": q,
            "messages": [],
            "agent_path": [],
            "latency": {}
        }
        res = await intent_router_agent(state)
        # Should match rule-based immediately
        assert res["confidence"] == 1.0
        assert "intent_router_agent" in res["agent_path"]
        assert "intent_router_agent" in res["latency"]


@pytest.mark.asyncio
async def test_intent_router_llm_fallback():
    # 5 complex/ambiguous queries falling back to LLM analysis
    complex_queries = [
        "Hãy tìm xem có khách nào phàn nàn về chất lượng phục vụ của nhân viên F&B nhưng đánh giá cao phòng ốc không?",
        "Tôi muốn biết sự khác biệt lớn nhất giữa Booking và TripAdvisor về khía cạnh đồ ăn sáng",
        "đánh giá tổng quan năm nay của khách sạn so với Marriott Đà Nẵng",
        "tại sao khách hàng lại giận dữ khi nhận phòng lúc 2 giờ chiều?",
        "tổng hợp các gợi ý cải thiện thái độ lễ tân"
    ]
    
    for q in complex_queries:
        state = {
            "query": q,
            "raw_query": q,
            "messages": [],
            "agent_path": [],
            "latency": {}
        }
        res = await intent_router_agent(state)
        # Will fallback to LLM
        assert res["intent"] in [
            "ASPECT_ANALYSIS", "COMPETITOR_COMPARISON", "NEGATIVE_REVIEWS", 
            "ACTION_RECOMMENDATION", "GENERAL"
        ]
        assert "intent_router_agent" in res["agent_path"]


@pytest.mark.asyncio
async def test_intent_router_coreference_history():
    # 5 co-reference queries with history context that bypass rule-based checks
    from langchain_core.messages import HumanMessage, AIMessage
    
    history = [
        HumanMessage(content="Nhân viên lễ tân phục vụ thế nào?"),
        AIMessage(content="Nhân viên lễ tân được đánh giá rất thân thiện, tuy nhiên check-in hơi chậm.")
    ]
    
    co_references = [
        "cái đó thì sao?",
        "thế còn Booking?",
        "họ chê gì?",
        "có review nào không?",
        "soạn mẫu trả lời"
    ]
    
    for q in co_references:
        state = {
            "query": q,
            "raw_query": q,
            "messages": history,
            "agent_path": [],
            "latency": {}
        }
        res = await intent_router_agent(state)
        # Bypasses rule-based (returns None) and triggers LLM co-reference resolution
        assert "intent_router_agent" in res["agent_path"]
