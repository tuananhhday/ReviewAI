import time
from dotenv import load_dotenv
load_dotenv()

from src.services.db_service import DBService

def main():
    print("Testing DB connection...")
    conn = DBService.get_connection()
    if not conn:
        print("Failed to get DB connection!")
        return
        
    print("DB connected! Querying counts...")
    cursor = conn.cursor()
    try:
        start = time.perf_counter()
        cursor.execute("SELECT COUNT(*) FROM reviews")
        reviews_count = cursor.fetchone()[0]
        print(f"Total reviews: {reviews_count} (time: {time.perf_counter() - start:.3f}s)")
        
        start = time.perf_counter()
        cursor.execute("SELECT COUNT(*) FROM review_embeddings")
        embeddings_count = cursor.fetchone()[0]
        print(f"Total embeddings: {embeddings_count} (time: {time.perf_counter() - start:.3f}s)")
        
    except Exception as e:
        print(f"Error querying DB: {e}")
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    main()
