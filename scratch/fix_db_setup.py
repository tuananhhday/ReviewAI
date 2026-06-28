import sys, os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))
from src.services.db_service import DBService

conn = DBService.get_connection()
cursor = conn.cursor()

# Move admin user to org 7 (TripAdvisor org - has all 879K reviews)
cursor.execute("UPDATE users SET organization_id = 7 WHERE email = 'admin@ai20k.com'")
print(f"Updated admin org to 7, rows affected: {cursor.rowcount}")

# Add missing linked_hotel_id column to competitor_hotels if not already present
cursor.execute("ALTER TABLE competitor_hotels ADD COLUMN IF NOT EXISTS linked_hotel_id BIGINT NULL")
print("competitor_hotels.linked_hotel_id: OK")

conn.commit()
conn.close()
print("Done!")
