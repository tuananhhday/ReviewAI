import sys, os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))
from src.services.db_service import DBService

conn = DBService.get_connection()
cursor = conn.cursor()

hotel_id = 9086

print("Cleaning up old analysis data for hotel 9086...")

# Delete sentiment results
cursor.execute("""
    DELETE FROM sentiment_results 
    WHERE review_aspect_id IN (
        SELECT id FROM review_aspects 
        WHERE review_id IN (SELECT id FROM reviews WHERE hotel_id = %s)
    )
""", (hotel_id,))
print(f"Deleted sentiment_results count: {cursor.rowcount}")

# Delete review aspects
cursor.execute("""
    DELETE FROM review_aspects 
    WHERE review_id IN (SELECT id FROM reviews WHERE hotel_id = %s)
""", (hotel_id,))
print(f"Deleted review_aspects count: {cursor.rowcount}")

# Delete review responses
cursor.execute("""
    DELETE FROM review_responses 
    WHERE review_id IN (SELECT id FROM reviews WHERE hotel_id = %s)
""", (hotel_id,))
print(f"Deleted review_responses count: {cursor.rowcount}")

# Delete review issue mappings
cursor.execute("""
    DELETE FROM review_issue_mappings 
    WHERE issue_cluster_id IN (SELECT id FROM issue_clusters WHERE hotel_id = %s)
""", (hotel_id,))
print(f"Deleted review_issue_mappings count: {cursor.rowcount}")

# Delete recommendations
cursor.execute("DELETE FROM recommendations WHERE hotel_id = %s", (hotel_id,))
print(f"Deleted recommendations count: {cursor.rowcount}")

# Delete issue clusters
cursor.execute("DELETE FROM issue_clusters WHERE hotel_id = %s", (hotel_id,))
print(f"Deleted issue_clusters count: {cursor.rowcount}")

# Delete dashboard reports
cursor.execute("DELETE FROM dashboard_reports WHERE hotel_id = %s", (hotel_id,))
print(f"Deleted dashboard_reports count: {cursor.rowcount}")

# Reset review status to 'imported'
cursor.execute("UPDATE reviews SET processing_status = 'imported' WHERE hotel_id = %s", (hotel_id,))
print(f"Reset reviews status to 'imported', count: {cursor.rowcount}")

conn.commit()
conn.close()
print("Reset Done!")
