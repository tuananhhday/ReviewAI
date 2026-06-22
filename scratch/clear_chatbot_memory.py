import os
import sys
from dotenv import load_dotenv

# Add workspace directory to python path
sys.path.insert(0, os.getcwd())

from src.services.db_service import DBService

def clear_db():
    print("Connecting to DB to clear chatbot_memory table...")
    conn = DBService.get_connection()
    if conn:
        try:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM chatbot_memory;")
            conn.commit()
            print("Successfully cleared PostgreSQL table 'chatbot_memory'.")
            cursor.close()
        except Exception as e:
            print(f"Error clearing Postgres table: {e}")
        finally:
            conn.close()
    else:
        print("No PostgreSQL connection available or configured. Local JSON memory was already deleted.")

if __name__ == "__main__":
    load_dotenv()
    clear_db()
