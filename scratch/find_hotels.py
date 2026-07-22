from dotenv import load_dotenv
load_dotenv()
from src.services.db_service import DBService

def main():
    conn = DBService.get_connection()
    if not conn:
        print("Failed to get DB connection")
        return
    cursor = conn.cursor()
    cursor.execute("select id, name from hotels where name ILIKE '%danang%' or name ILIKE '%seaside%' or name ILIKE '%pennsylvania%'")
    for r in cursor.fetchall():
        print(f"ID: {r[0]}, Name: {r[1]}")
    cursor.close()
    conn.close()

if __name__ == "__main__":
    main()
