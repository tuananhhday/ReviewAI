import time
from dotenv import load_dotenv
load_dotenv()

# Force HAS_FAISS = False
import src.services.retrieval
src.services.retrieval.HAS_FAISS = False

from src.services.retrieval import RetrievalService
from src.services.embedding import embed_texts

def main():
    print("Warming up sentence-transformers...")
    embed_texts(["Warmup"])
    
    print("\nRunning warmed-up searches...")
    latencies = []
    for i in range(5):
        start = time.perf_counter()
        results = RetrievalService.hybrid_retrieval(
            hotel_id="1",
            query_text="phòng ồn ào cách âm kém",
            limit=5
        )
        latency = time.perf_counter() - start
        latencies.append(latency)
        print(f"Query {i+1} completed in: {latency:.3f}s, results: {len(results)}")
        
    print(f"\nAverage search latency: {sum(latencies)/len(latencies):.3f}s")

if __name__ == "__main__":
    main()
