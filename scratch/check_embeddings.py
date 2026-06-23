import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))

from src.services.db_service import DBService

conn = DBService.get_connection()
if conn:
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM reviews;")
        reviews_count = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM review_embeddings;")
        embeddings_count = cursor.fetchone()[0]
        
        print(f"Reviews Count: {reviews_count}")
        print(f"Embeddings Count: {embeddings_count}")
        
        if embeddings_count > 0:
            cursor.execute("SELECT review_id, vector_dims(embedding) FROM review_embeddings LIMIT 5;")
            for row in cursor.fetchall():
                print(f"review_id: {row[0]}, dimensions: {row[1]}")
                
        cursor.close()
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()
else:
    print("Cannot connect to database")
