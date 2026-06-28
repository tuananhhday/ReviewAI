import sys, os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))
from src.services.db_service import DBService

conn = DBService.get_connection()
cursor = conn.cursor()

# Set status of all reviews of hotel 9086 to 'imported' so the pipeline processes them
cursor.execute("UPDATE reviews SET processing_status = 'imported' WHERE hotel_id = 9086")
print(f"Updated reviews count: {cursor.rowcount}")

conn.commit()
conn.close()
print("Done!")
