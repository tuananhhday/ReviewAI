import sys, os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))
from src.services.db_service import DBService

conn = DBService.get_connection()
cursor = conn.cursor()

demo_hotel_ids = (1, 2, 3, 4, 5)
demo_platform_ids = (1, 2, 3, 4, 5)
demo_org_ids = (1, 2, 3, 4, 5, 6)

print("Starting clean deletion of demo data...")

# 0. Update users belonging to demo orgs to org 7 so we don't violate FK constraints
cursor.execute("UPDATE users SET organization_id = 7 WHERE organization_id IN %s", (demo_org_ids,))
print(f"Updated users to org 7 count: {cursor.rowcount}")

# 1. Delete model_runs for demo jobs
cursor.execute("""
    DELETE FROM model_runs 
    WHERE analysis_job_id IN (
        SELECT id FROM analysis_jobs WHERE hotel_id IN %s
    )
""", (demo_hotel_ids,))
print(f"Deleted model_runs count: {cursor.rowcount}")

# 2. Delete analysis_jobs
cursor.execute("DELETE FROM analysis_jobs WHERE hotel_id IN %s", (demo_hotel_ids,))
print(f"Deleted analysis_jobs count: {cursor.rowcount}")

# 3. Delete sentiment_results for reviews of demo hotels
cursor.execute("""
    DELETE FROM sentiment_results 
    WHERE review_aspect_id IN (
        SELECT id FROM review_aspects 
        WHERE review_id IN (SELECT id FROM reviews WHERE hotel_id IN %s)
    )
""", (demo_hotel_ids,))
print(f"Deleted sentiment_results count: {cursor.rowcount}")

# 4. Delete review aspects
cursor.execute("DELETE FROM review_aspects WHERE review_id IN (SELECT id FROM reviews WHERE hotel_id IN %s)", (demo_hotel_ids,))
print(f"Deleted review_aspects count: {cursor.rowcount}")

# 5. Delete review embeddings
cursor.execute("DELETE FROM review_embeddings WHERE review_id IN (SELECT id FROM reviews WHERE hotel_id IN %s)", (demo_hotel_ids,))
print(f"Deleted review_embeddings count: {cursor.rowcount}")

# 6. Delete review responses
cursor.execute("DELETE FROM review_responses WHERE review_id IN (SELECT id FROM reviews WHERE hotel_id IN %s)", (demo_hotel_ids,))
print(f"Deleted review_responses count: {cursor.rowcount}")

# 7. Delete review translations
cursor.execute("DELETE FROM review_translations WHERE review_id IN (SELECT id FROM reviews WHERE hotel_id IN %s)", (demo_hotel_ids,))
print(f"Deleted review_translations count: {cursor.rowcount}")

# 8. Delete review issue mappings
cursor.execute("DELETE FROM review_issue_mappings WHERE issue_cluster_id IN (SELECT id FROM issue_clusters WHERE hotel_id IN %s)", (demo_hotel_ids,))
print(f"Deleted review_issue_mappings count: {cursor.rowcount}")

# 9. Delete competitor_comparisons
cursor.execute("""
    DELETE FROM competitor_comparisons 
    WHERE hotel_id IN %s OR competitor_hotel_id IN (
        SELECT id FROM competitor_hotels WHERE hotel_id IN %s OR linked_hotel_id IN %s
    )
""", (demo_hotel_ids, demo_hotel_ids, demo_hotel_ids))
print(f"Deleted competitor_comparisons count: {cursor.rowcount}")

# 10. Delete recommendations
cursor.execute("DELETE FROM recommendations WHERE hotel_id IN %s", (demo_hotel_ids,))
print(f"Deleted recommendations count: {cursor.rowcount}")

# 11. Delete issue clusters
cursor.execute("DELETE FROM issue_clusters WHERE hotel_id IN %s", (demo_hotel_ids,))
print(f"Deleted issue_clusters count: {cursor.rowcount}")

# 12. Delete dashboard_reports
cursor.execute("DELETE FROM dashboard_reports WHERE hotel_id IN %s", (demo_hotel_ids,))
print(f"Deleted dashboard_reports count: {cursor.rowcount}")

# 13. Delete trend_metrics
cursor.execute("DELETE FROM trend_metrics WHERE hotel_id IN %s", (demo_hotel_ids,))
print(f"Deleted trend_metrics count: {cursor.rowcount}")

# 14. Delete insights
cursor.execute("DELETE FROM insights WHERE hotel_id IN %s", (demo_hotel_ids,))
print(f"Deleted insights count: {cursor.rowcount}")

# 15. Delete chatbot_memory
cursor.execute("DELETE FROM chatbot_memory WHERE hotel_id IN %s", (tuple(str(x) for x in demo_hotel_ids),))
print(f"Deleted chatbot_memory count: {cursor.rowcount}")

# 16. Delete import_batches
cursor.execute("DELETE FROM import_batches WHERE hotel_id IN %s", (demo_hotel_ids,))
print(f"Deleted import_batches count: {cursor.rowcount}")

# 17. Delete competitor_hotels
cursor.execute("DELETE FROM competitor_hotels WHERE hotel_id IN %s OR linked_hotel_id IN %s", (demo_hotel_ids, demo_hotel_ids))
print(f"Deleted competitor_hotels count: {cursor.rowcount}")

# 18. Delete hotel_platform_accounts
cursor.execute("DELETE FROM hotel_platform_accounts WHERE hotel_id IN %s", (demo_hotel_ids,))
print(f"Deleted hotel_platform_accounts count: {cursor.rowcount}")

# 19. Delete reviews
cursor.execute("DELETE FROM reviews WHERE hotel_id IN %s", (demo_hotel_ids,))
print(f"Deleted reviews count: {cursor.rowcount}")

# 20. Delete hotels
cursor.execute("DELETE FROM hotels WHERE id IN %s", (demo_hotel_ids,))
print(f"Deleted hotels count: {cursor.rowcount}")

# 21. Delete platforms
cursor.execute("DELETE FROM platforms WHERE id IN %s", (demo_platform_ids,))
print(f"Deleted platforms count: {cursor.rowcount}")

# 22. Delete organizations
cursor.execute("DELETE FROM organizations WHERE id IN %s", (demo_org_ids,))
print(f"Deleted organizations count: {cursor.rowcount}")

conn.commit()
conn.close()
print("Deletion completed successfully!")
