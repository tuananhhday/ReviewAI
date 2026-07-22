import sqlite3
import os

def main():
    db_path = "./data/app.db"
    print(f"Checking SQLite database at {db_path}...")
    if not os.path.exists(db_path):
        print("SQLite file does not exist!")
        return
        
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    try:
        cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
        tables = [t[0] for t in cur.fetchall()]
        print(f"Tables: {tables}")
        
        if "hotels" in tables:
            cur.execute("SELECT COUNT(*) FROM hotels")
            print(f"Total hotels in SQLite: {cur.fetchone()[0]}")
            cur.execute("SELECT id, name FROM hotels LIMIT 5")
            print(f"Sample hotels: {cur.fetchall()}")
            
        if "reviews" in tables:
            cur.execute("SELECT COUNT(*) FROM reviews")
            print(f"Total reviews in SQLite: {cur.fetchone()[0]}")
            cur.execute("SELECT id, hotel_id FROM reviews LIMIT 5")
            print(f"Sample reviews: {cur.fetchall()}")
            
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    main()
