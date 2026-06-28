import time
import asyncio
from dotenv import load_dotenv
load_dotenv()

# Force HAS_FAISS = False and mock rerank_results to bypass redundant re-embeddings
import src.services.retrieval
src.services.retrieval.HAS_FAISS = False

original_rerank = src.services.retrieval.RetrievalService.rerank_results
def optimized_rerank(query_text, candidates, limit=5):
    return candidates[:limit]
src.services.retrieval.RetrievalService.rerank_results = optimized_rerank

from src.agents.graph import agent

async def main():
    print("Testing optimized chatbot latency...")
    # First query (warmup)
    config = {"configurable": {"thread_id": "test-session-profile-opt"}, "recursion_limit": 25}
    start = time.perf_counter()
    res = await agent.ainvoke({
        "query": "Khách sạn có bao nhiêu đánh giá và điểm trung bình ra sao?",
        "context": "Hotel Name: Resort Danang 999",
    }, config=config)
    print(f"Query 1 latency: {time.perf_counter() - start:.3f}s")
    
    # Second query (warmed up)
    start = time.perf_counter()
    res = await agent.ainvoke({
        "query": "lấy cho tôi các đánh giá xấu gần đây",
        "context": "Hotel Name: Resort Danang 999",
    }, config=config)
    print(f"Query 2 latency: {time.perf_counter() - start:.3f}s")
    print(f"Response: {res.get('response')[:200]}...")

if __name__ == "__main__":
    asyncio.run(main())
