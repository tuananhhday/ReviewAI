import pytest
from unittest.mock import patch
from src.agents.nodes.formatter_agent import formatter_agent
from src.agents.nodes.memory_agent import memory_agent


@pytest.mark.asyncio
async def test_formatter_agent_general_greeting():
    # If GENERAL intent has a greeting query, format welcome message directly
    state = {
        "query": "Xin chào ReviewAI",
        "intent": "GENERAL",
        "response": "Hello, how can I help you?",
        "messages": [],
        "agent_path": [],
        "latency": {}
    }
    
    result = await formatter_agent(state)
    assert "Tôi là trợ lý ReviewAI, có thể giúp anh/chị" in result["final_answer"]
    assert "1. Tóm tắt nhanh hôm nay" in result["final_answer"]
    assert "formatter_agent" in result["agent_path"]


@pytest.mark.asyncio
async def test_formatter_agent_negative_reviews():
    # Formatter should format NEGATIVE_REVIEWS correctly using LLM
    state = {
        "query": "Cho tôi xem các đánh giá tiêu cực",
        "intent": "NEGATIVE_REVIEWS",
        "response": "Một số review phàn nàn về thái độ phục vụ [ID: 1 | Platform: TripAdvisor].",
        "messages": [],
        "agent_path": [],
        "latency": {}
    }
    
    # We mock LLM formatting to return clean response conforming to NEGATIVE_REVIEWS rules
    mock_formatted_content = (
        "Trong dữ liệu hiện có, các phản hồi tiêu cực nổi bật là...\n"
        "- TripAdvisor [ID: 1 | Rating: 2/10]: Phòng ốc hơi cũ và nhân viên thờ ơ.\n"
        "- Gợi ý hành động: Huấn luyện lại bộ phận Service.Staff."
    )
    
    class MockLLMResponse:
        content = mock_formatted_content
        
    async def mock_ainvoke(*args, **kwargs):
        return MockLLMResponse()
        
    with patch("src.agents.nodes.formatter_agent.get_llm") as mock_get_llm:
        mock_llm_instance = mock_get_llm.return_value
        mock_llm_instance.ainvoke = mock_ainvoke
        
        result = await formatter_agent(state)
        
        assert "Trong dữ liệu hiện có, các phản hồi tiêu cực nổi bật là..." in result["final_answer"]
        assert "formatter_agent" in result["agent_path"]
        assert result["final_answer"] == mock_formatted_content


@pytest.mark.asyncio
async def test_memory_agent_db_error_robustness():
    # If DBService throws an exception, memory_agent must NOT crash and must return clean state updates
    state = {
        "messages": [],
        "summary": "Tóm tắt trước đó",
        "session_id": "test_session_123",
        "hotel_id": "1",
        "context": "Context 123",
        "agent_path": [],
        "latency": {}
    }
    
    # Mocking DBService.save_chat_history to throw a database connection error
    with patch("src.services.db_service.DBService.save_chat_history", side_effect=Exception("Connection refused")):
        # Executing memory_agent node
        result = await memory_agent(state)
        
        # Must execute cleanly and return the state variables without throwing the exception
        assert result["summary"] == "Tóm tắt trước đó"
        assert "memory_agent" in result["agent_path"]
        assert "memory_agent" in result["latency"]
