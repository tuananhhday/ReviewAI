from dotenv import load_dotenv
load_dotenv()
from src.services.db_service import DBService

def main():
    conn = DBService.get_connection()
    if not conn:
        print("Failed to get DB connection")
        return
    cursor = conn.cursor()
    try:
        # Check index
        cursor.execute("""
            SELECT indexname, indexdef 
            FROM pg_indexes 
            WHERE tablename = 'review_embeddings'
        """)
        indexes = cursor.fetchall()
        print("Indexes on review_embeddings:")
        for idx in indexes:
            print(f"- {idx[0]}: {idx[1]}")
            
    except Exception as e:
        print(f"Error: {e}")
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    main()
