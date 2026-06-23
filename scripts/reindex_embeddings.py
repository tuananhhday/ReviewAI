import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))

from src.services.db_service import DBService
from src.services.embedding import embed_texts

def reindex():
    conn = DBService.get_connection()
    if not conn:
        print("Error: Could not connect to PostgreSQL database.")
        sys.exit(1)
        
    try:
        cursor = conn.cursor()
        
        # Check column types
        cursor.execute("""
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'review_embeddings';
        """)
        cols = cursor.fetchall()
        print("review_embeddings columns:", cols)
        
        # Fetch all reviews
        cursor.execute("SELECT id, review_text FROM reviews ORDER BY id ASC;")
        reviews = cursor.fetchall()
        print(f"Total reviews in database: {len(reviews)}")
        
        if not reviews:
            print("No reviews found in database.")
            return
            
        print("Computing embeddings...")
        batch_size = 50
        inserted_count = 0
        
        for i in range(0, len(reviews), batch_size):
            batch = reviews[i:i+batch_size]
            r_ids = [r[0] for r in batch]
            texts = [r[1] or "" for r in batch]
            
            # Embed texts
            model_name, dimension, vectors = embed_texts(texts)
            
            # Upsert
            for r_id, vector in zip(r_ids, vectors):
                # Format vector as postgres array string e.g. '[0.1,0.2,...]'
                vector_str = "[" + ",".join(map(str, vector)) + "]"
                
                cursor.execute(
                    """
                    INSERT INTO review_embeddings (review_id, embedding_model, embedding)
                    VALUES (%s, %s, %s::vector)
                    ON CONFLICT (review_id, embedding_model)
                    DO UPDATE SET embedding = EXCLUDED.embedding, created_at = NOW();
                    """,
                    (r_id, model_name.replace("-fallback", ""), vector_str)
                )
                inserted_count += 1
                
            conn.commit()
            print(f"Indexed batch {i // batch_size + 1}/{((len(reviews) - 1) // batch_size) + 1} ({inserted_count} reviews total)")
            
        print(f"Embedding reindexing completed. Successfully indexed {inserted_count} reviews.")
        
    except Exception as e:
        print(f"Error during reindexing: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    reindex()
