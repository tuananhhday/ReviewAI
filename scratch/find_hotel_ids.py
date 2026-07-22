from dotenv import load_dotenv
load_dotenv()
from src.services.db_service import DBService

def main():
    conn = DBService.get_connection()
    if not conn:
        print("Failed to get DB connection")
        return
    cursor = conn.cursor()
    cursor.execute("SELECT hotel_id, COUNT(*) FROM reviews GROUP BY hotel_id ORDER BY COUNT(*) DESC LIMIT 10")
    for r in cursor.fetchall():
        print(f"Hotel ID: {r[0]}, Reviews count: {r[1]}")
    cursor.close()
    conn.close()

if __name__ == "__main__":
    main()
