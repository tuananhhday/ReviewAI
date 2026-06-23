import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))

from src.services.db_service import DBService

conn = DBService.get_connection()
if conn:
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'issue_clusters';")
        print("issue_clusters columns:")
        for col in cursor.fetchall():
            print(col)
            
        cursor.execute("SELECT COUNT(*) FROM issue_clusters;")
        print("\nClusters count:", cursor.fetchone()[0])
        
        cursor.execute("SELECT * FROM issue_clusters LIMIT 2;")
        print("\nSample rows:")
        for row in cursor.fetchall():
            print(row)
            
        cursor.close()
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()
else:
    print("Cannot connect to DB")
