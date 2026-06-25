import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))

from src.services.db_service import DBService

conn = DBService.get_connection()
if conn:
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT id, hotel_id, review_text FROM reviews WHERE id IN ('rev_test_001', 'rev_test_002');")
        rows = cursor.fetchall()
        print("Mock reviews in postgres by ID:", rows)
        
        cursor.execute("SELECT id, hotel_id, review_text FROM reviews WHERE review_text LIKE '%Phòng số 402%';")
        rows2 = cursor.fetchall()
        print("Mock reviews in postgres by text LIKE Room 402:", rows2)
        
        cursor.close()
    except Exception as e:
        print("Error:", e)
    finally:
        conn.close()
else:
    print("No database connection")
