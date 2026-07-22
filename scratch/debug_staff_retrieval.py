import sys
sys.path.insert(0, '.')
from src.services.db_service import DBService

hotel_id = "9086"
query = "phàn nàn về nhân viên"
aspect = "Service.Staff"
rating_threshold = 6.5

print("=== TEST 1: hybrid_retrieval with aspect=Service.Staff ===")
results = DBService.hybrid_retrieval(
    hotel_id=hotel_id,
    query_text=query,
    aspect=aspect,
    platform=None,
    rating_threshold=rating_threshold,
    limit=5
)
print(f"Results count: {len(results)}")
for r in results:
    print(f"  ID:{r.get('review_id')} | Rating:{r.get('rating')} | Date:{r.get('review_date')}")
    print(f"  Text: {str(r.get('review_text',''))[:120]}")

print()
print("=== TEST 2: hybrid_retrieval WITHOUT aspect filter ===")
results2 = DBService.hybrid_retrieval(
    hotel_id=hotel_id,
    query_text=query,
    aspect=None,
    platform=None,
    rating_threshold=rating_threshold,
    limit=10
)
print(f"Results count: {len(results2)}")
for r in results2:
    print(f"  ID:{r.get('review_id')} | Rating:{r.get('rating')} | Date:{r.get('review_date')}")
    print(f"  Text: {str(r.get('review_text',''))[:120]}")

print()
print("=== TEST 3: Direct SQL - Count reviews with staff keywords ===")
conn = DBService.get_connection()
cur = conn.cursor()
cur.execute("""
    SELECT COUNT(*) as cnt
    FROM reviews r
    WHERE r.hotel_id = 9086
      AND r.normalized_rating <= 6.5
      AND (r.review_text ILIKE '%staff%' OR r.review_text ILIKE '%rude%'
           OR r.review_text ILIKE '%nhân viên%' OR r.review_text ILIKE '%service%'
           OR r.review_text ILIKE '%front desk%' OR r.review_text ILIKE '%receptionist%')
""")
print("Count with staff keywords:", cur.fetchone()[0])

print()
print("=== TEST 4: Direct SQL - Sample 5 reviews with staff keywords (newest first) ===")
cur.execute("""
    SELECT r.id, r.normalized_rating, r.review_date, SUBSTRING(r.review_text, 1, 150) as excerpt
    FROM reviews r
    WHERE r.hotel_id = 9086
      AND r.normalized_rating <= 6.5
      AND (r.review_text ILIKE '%staff%' OR r.review_text ILIKE '%rude%'
           OR r.review_text ILIKE '%nhân viên%' OR r.review_text ILIKE '%service%'
           OR r.review_text ILIKE '%front desk%' OR r.review_text ILIKE '%receptionist%')
    ORDER BY r.review_date DESC
    LIMIT 5
""")
rows = cur.fetchall()
for row in rows:
    print(f"  ID:{row[0]} | Rating:{row[1]} | Date:{row[2]}")
    print(f"  Text: {row[3]}")

print()
print("=== TEST 5: Check review_aspects table for Service.Staff ===")
cur.execute("""
    SELECT COUNT(*) as cnt
    FROM review_aspects ra
    JOIN aspects a ON a.id = ra.aspect_id
    JOIN reviews r ON r.id = ra.review_id
    WHERE r.hotel_id = 9086 AND (a.name ILIKE '%service%' OR a.name ILIKE '%staff%')
""")
print("review_aspects count for service/staff:", cur.fetchone()[0])

cur.close()
conn.close()
