import sys
import os

# Add root directory to path to import src
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))

from src.services.db_service import DBService

conn = DBService.get_connection()
if conn:
    try:
        cursor = conn.cursor()
        
        # Check aspects in DB
        print("=== aspects ===")
        cursor.execute("SELECT id, name FROM aspects;")
        for row in cursor.fetchall():
            print(row)
            
        # Check sentiment_results values
        print("\n=== sentiment_results distinct labels ===")
        cursor.execute("SELECT sentiment_label, COUNT(*) FROM sentiment_results GROUP BY sentiment_label;")
        for row in cursor.fetchall():
            print(row)
            
        # Check a few review_aspects
        print("\n=== Sample review_aspects ===")
        cursor.execute("SELECT id, review_id, aspect_id FROM review_aspects LIMIT 5;")
        for row in cursor.fetchall():
            print(row)
            
        # Check a few sentiment_results join aspects
        print("\n=== Sample joined review_aspects with sentiment and aspects ===")
        cursor.execute(
            """
            SELECT ra.id, a.name, sr.sentiment_label, sr.sentiment_score
            FROM review_aspects ra
            JOIN aspects a ON a.id = ra.aspect_id
            JOIN sentiment_results sr ON sr.review_aspect_id = ra.id
            LIMIT 10;
            """
        )
        for row in cursor.fetchall():
            print(row)
            
        cursor.close()
    except Exception as e:
        print(f"Error querying: {e}")
    finally:
        conn.close()
else:
    print("FAILED: Could not connect to PostgreSQL.")
