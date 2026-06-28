import time
import asyncio
import sys
from dotenv import load_dotenv
load_dotenv()

# Force HAS_FAISS = False and bypass reranking
import src.services.retrieval
src.services.retrieval.HAS_FAISS = False

def optimized_rerank(query_text, candidates, limit=5):
    return candidates[:limit]
src.services.retrieval.RetrievalService.rerank_results = optimized_rerank

from src.agents.graph import agent
from src.services.embedding import embed_texts

async def main():
    # Force output encoding to utf-8
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')

    print("Warming up embedding model...")
    embed_texts(["Warmup"])
    
    config = {"configurable": {"thread_id": "test-session-steps"}, "recursion_limit": 25}
    
    print("\nRunning Query 1...")
    start = time.perf_counter()
    res = await agent.ainvoke({
        "query": "lấy cho tôi các đánh giá xấu gần đây",
        "context": "Hotel Name: Resort Danang 999",
    }, config=config)
    print(f"Query completed in: {time.perf_counter() - start:.3f}s")
    
    print("\nMessage history in state:")
    messages = res.get("messages", [])
    for idx, msg in enumerate(messages):
        role = msg.type
        content_preview = str(msg.content)[:150].replace("\n", " ")
        tool_calls = getattr(msg, "tool_calls", None)
        print(f"[{idx+1}] Role: {role} | Content: {content_preview}")
        if tool_calls:
            print(f"    Tool calls: {tool_calls}")

if __name__ == "__main__":
    asyncio.run(main())
