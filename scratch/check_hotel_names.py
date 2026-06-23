import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))

from src.services.db_service import DBService

conn = DBService.get_connection()
if conn:
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT id, name FROM hotels;")
        print("Hotels in Postgres:", cursor.fetchall())
        
        cursor.execute("SELECT COUNT(*) FROM reviews WHERE hotel_id = 1;")
        print("Reviews count for hotel_id 1:", cursor.fetchone()[0])
        
        cursor.close()
    except Exception as e:
        print("Error:", e)
    finally:
        conn.close()
else:
    print("No database connection")
