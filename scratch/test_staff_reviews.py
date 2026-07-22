import sys
sys.path.insert(0, '.')
import asyncio

async def test_staff_query():
    from src.agents.graph import agent
    from src.agents.state import AgentState

    state = AgentState(
        query="lấy cho tôi 20 đánh giá tiêu cực phàn nàn về nhân viên thời gian mới nhất",
        hotel_id="9086",
        session_id="test-staff-001",
        messages=[],
        metadata={},
        context="",
        summary=""
    )
    result = await agent.ainvoke(state)
    msgs = result.get("messages", [])
    if msgs:
        final = msgs[-1]
        content = final.content if hasattr(final, "content") else str(final)
        print("=== AGENT RESPONSE ===")
        print(content)
    else:
        print("No messages in result")

asyncio.run(test_staff_query())
