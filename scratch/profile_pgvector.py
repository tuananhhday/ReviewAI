import time
import os
from dotenv import load_dotenv
load_dotenv()

# Force HAS_FAISS = False
import src.services.retrieval
src.services.retrieval.HAS_FAISS = False

from src.services.retrieval import RetrievalService

def main():
    print("Testing PostgreSQL pgvector hybrid search latency...")
    start = time.perf_counter()
    
    results = RetrievalService.hybrid_retrieval(
        hotel_id="1",
        query_text="Khách sạn có bao nhiêu đánh giá và điểm trung bình ra sao?",
        limit=5
    )
    
    latency = time.perf_counter() - start
    print(f"PostgreSQL pgvector search completed in: {latency:.3f}s")
    print(f"Results count: {len(results)}")
    for idx, r in enumerate(results[:2]):
        print(f"Result {idx+1}: ID: {r.get('review_id')}, similarity: {r.get('similarity')}")

if __name__ == "__main__":
    main()
