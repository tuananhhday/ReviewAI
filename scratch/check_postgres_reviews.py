import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))

from src.services.db_service import DBService

conn = DBService.get_connection()
if conn:
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT DISTINCT hotel_id FROM reviews;")
        hotel_ids = cursor.fetchall()
        print("Distinct hotel_ids in reviews:", hotel_ids)
        
        cursor.execute("SELECT id, hotel_id, platform_id, SUBSTRING(review_text FROM 1 FOR 100) FROM reviews LIMIT 5;")
        print("\nSample reviews in Postgres:")
        for row in cursor.fetchall():
            print(row)
            
        cursor.close()
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()
else:
    print("Cannot connect to database")
