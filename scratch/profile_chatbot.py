import asyncio
import time
from dotenv import load_dotenv
load_dotenv()

from src.services.chatbot_pipeline import ChatbotPipelineService
from src.agents.graph import agent

async def main():
    print("Testing chatbot latency...")
    start = time.perf_counter()
    config = {"configurable": {"thread_id": "test-session-profile"}, "recursion_limit": 25}
    
    # Run agent
    res = await agent.ainvoke({
        "query": "Khách sạn có bao nhiêu đánh giá và điểm trung bình ra sao?",
        "context": "Hotel Name: Resort Danang 999",
    }, config=config)
    
    end = time.perf_counter()
    print(f"Total response latency: {end - start:.3f}s")
    print(f"Response: {res.get('response')}")
    print(f"Analysis: {res.get('analysis')}")

if __name__ == "__main__":
    asyncio.run(main())
