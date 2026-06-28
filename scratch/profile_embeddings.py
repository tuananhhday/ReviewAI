import time
import os
from dotenv import load_dotenv
load_dotenv()

from src.services.embedding import embed_texts
from src.services.retrieval import RetrievalService

def main():
    print("Testing sentence-transformers load and embedding time...")
    start = time.perf_counter()
    model_name, dim, vectors = embed_texts(["Test sentence for embedding."])
    print(f"Embedding completed in: {time.perf_counter() - start:.3f}s")
    print(f"Model: {model_name}, dim: {dim}")
    
    print("\nTesting FAISS index loading...")
    start = time.perf_counter()
    index_path = os.path.join(os.getcwd(), "data", "faiss_index.bin")
    exists = os.path.exists(index_path)
    print(f"FAISS index exists on disk: {exists}")
    
    idx = RetrievalService.get_faiss_index()
    if idx is not None:
        print(f"FAISS index loaded in {time.perf_counter() - start:.3f}s. Total vectors: {idx.ntotal}")
    else:
        print(f"FAISS index could not be loaded/built. Time: {time.perf_counter() - start:.3f}s")

if __name__ == "__main__":
    main()
