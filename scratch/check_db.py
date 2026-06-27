from src.services.db_service import DBService

def main():
    conn = DBService.get_connection()
    if not conn:
        print("No DB connection")
        return
    
    cursor = conn.cursor()
    
    # Check hotels
    cursor.execute("SELECT id, name FROM hotels")
    print("All Hotels:")
    for r in cursor.fetchall():
        print(r)
        
    # Check competitor_hotels
    cursor.execute("SELECT id, hotel_id, name FROM competitor_hotels")
    print("\nAll Competitor Hotels:")
    for r in cursor.fetchall():
        print(r)

    cursor.close()
    conn.close()

if __name__ == "__main__":
    main()
