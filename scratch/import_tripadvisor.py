import sys
import os
import csv
import ast
import json
import re
from datetime import datetime

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))

from src.services.db_service import DBService
from src.services.embedding import embed_texts

OFFERINGS_CSV = "TripAdvisor_Hotel_Reviews/offerings.csv"
REVIEWS_CSV = "TripAdvisor_Hotel_Reviews/reviews.csv"

# Configuration
NUM_HOTELS_TO_IMPORT = 20
REVIEWS_PER_HOTEL = 300

def parse_date(date_str):
    if not date_str:
        return None
    try:
        # e.g., "2012-12-17"
        return datetime.strptime(date_str.strip(), "%Y-%m-%d").date()
    except Exception:
        return None

def anonymize_pii_local(text):
    """Fast local regex anonymizer for emails, phone numbers, and room numbers."""
    if not text:
        return ""
    sanitized = text
    # Mask Email
    sanitized = re.sub(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', '[EMAIL_MASKED]', sanitized)
    # Mask Phone Numbers (various formats)
    sanitized = re.sub(r'\b(?:\+?84|0)(?:\s*\d){9,10}\b', '[PHONE_MASKED]', sanitized)
    # Mask Room Numbers
    room_pattern = r'(?i)\b(room|phòng|suite|#)\s*(\d{2,4})\b'
    sanitized = re.sub(room_pattern, r'\1 [ROOM_MASKED]', sanitized)
    return sanitized

def main():
    print("=== STARTING TRIPADVISOR DATA IMPORT ===")
    
    conn = DBService.get_connection()
    if not conn:
        print("Error: Could not connect to PostgreSQL.")
        sys.exit(1)
        
    try:
        cursor = conn.cursor()
        
        # 1. Fetch aspects from database to construct dynamic name-to-id mapping
        cursor.execute("SELECT id, name FROM aspects;")
        db_aspects = cursor.fetchall()
        aspect_name_to_id = {name: aid for aid, name in db_aspects}
        print("Database aspects loaded:", aspect_name_to_id)
        
        # 2. Get or create specific TripAdvisor Organization
        cursor.execute("SELECT id FROM organizations WHERE name = 'TripAdvisor Org' LIMIT 1;")
        row = cursor.fetchone()
        if row:
            org_id = row[0]
        else:
            cursor.execute("INSERT INTO organizations (name, plan, status) VALUES ('TripAdvisor Org', 'enterprise', 'active') RETURNING id;")
            org_id = cursor.fetchone()[0]
            conn.commit()
        print("Using organization_id:", org_id)
        
        # 3. Get or create Platform ID for TripAdvisor
        cursor.execute("SELECT id FROM platforms WHERE name ILIKE '%tripadvisor%' LIMIT 1;")
        row = cursor.fetchone()
        if row:
            plat_id = row[0]
        else:
            cursor.execute(
                """
                INSERT INTO platforms (name, base_url, platform_type, rating_scale_min, rating_scale_max, is_active)
                VALUES ('TripAdvisor', 'https://www.tripadvisor.com', 'review_site', 1.0, 5.0, true) RETURNING id;
                """
            )
            plat_id = cursor.fetchone()[0]
            conn.commit()
        print("Using platform_id:", plat_id)
        
        # Clean up any existing TripAdvisor platform reviews and hotels to start fresh
        cursor.execute("DELETE FROM reviews WHERE platform_id = %s;", (plat_id,))
        cursor.execute("DELETE FROM hotels WHERE id IN (6, 7, 8, 9, 10);")
        cursor.execute("DELETE FROM hotels WHERE organization_id = %s;", (org_id,))
        conn.commit()
        print("Cleaned up previous TripAdvisor hotels and reviews to start fresh.")
        
        # 4. Load offerings from offerings.csv
        offerings = {}
        if not os.path.exists(OFFERINGS_CSV):
            print(f"Error: {OFFERINGS_CSV} not found.")
            return
            
        print(f"Reading {OFFERINGS_CSV}...")
        with open(OFFERINGS_CSV, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                hotel_id = row["id"]
                offerings[hotel_id] = {
                    "name": row["name"],
                    "address": row["address"],
                    "star_rating": float(row["hotel_class"]) if row.get("hotel_class") else None,
                    "city": "Unknown",
                    "country": "USA"
                }
        print(f"Loaded {len(offerings)} offerings from offerings.csv.")
        
        # 5. Read reviews.csv line-by-line and identify first 5 hotels with sufficient reviews
        if not os.path.exists(REVIEWS_CSV):
            print(f"Error: {REVIEWS_CSV} not found.")
            return
            
        print(f"Analyzing {REVIEWS_CSV} to select first {NUM_HOTELS_TO_IMPORT} hotels...")
        
        selected_hotel_ids = []
        hotel_review_counts = {}
        reviews_to_import = []
        
        with open(REVIEWS_CSV, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for idx, row in enumerate(reader):
                offering_id = row["offering_id"]
                
                # Check if offering is valid
                if offering_id not in offerings:
                    continue
                    
                # If we already selected the hotel and reached limit, skip
                if offering_id in selected_hotel_ids:
                    if len(hotel_review_counts[offering_id]) >= REVIEWS_PER_HOTEL:
                        continue
                else:
                    # If we have not selected it, check if we can select new hotel
                    if len(selected_hotel_ids) < NUM_HOTELS_TO_IMPORT:
                        selected_hotel_ids.append(offering_id)
                        hotel_review_counts[offering_id] = []
                    else:
                        # We already selected K hotels, and this is a new hotel, skip
                        continue
                        
                hotel_review_counts[offering_id].append(row)
                reviews_to_import.append(row)
                
                # Check if all selected hotels have enough reviews
                all_done = True
                for h_id in selected_hotel_ids:
                    if len(hotel_review_counts[h_id]) < REVIEWS_PER_HOTEL:
                        all_done = False
                        break
                        
                if all_done and len(selected_hotel_ids) == NUM_HOTELS_TO_IMPORT:
                    print(f"Successfully collected {REVIEWS_PER_HOTEL} reviews each for {NUM_HOTELS_TO_IMPORT} hotels after scanning {idx+1} rows.")
                    break
                    
        # 6. Insert selected hotels
        hotel_id_map = {} # maps offering_id (TripAdvisor) to postgres hotel_id
        for off_id in selected_hotel_ids:
            h_info = offerings[off_id]
            cursor.execute(
                """
                INSERT INTO hotels (organization_id, name, address, star_rating, city, country, status)
                VALUES (%s, %s, %s, %s, %s, %s, 'active') RETURNING id;
                """,
                (org_id, h_info["name"], h_info["address"], h_info["star_rating"], h_info["city"], h_info["country"])
            )
            pg_h_id = cursor.fetchone()[0]
            hotel_id_map[off_id] = pg_h_id
            print(f"Inserted hotel: {h_info['name']} (TA ID: {off_id} -> PG ID: {pg_h_id})")
        conn.commit()
        
        # 7. Map TripAdvisor aspects to DB aspects
        # service -> service (ID 2)
        # cleanliness -> room (ID 1)
        # value -> value (ID 6)
        # location -> location (ID 5)
        # rooms -> room (ID 1)
        ta_aspect_to_db_aspect = {
            "service": "service",
            "cleanliness": "room",
            "value": "value",
            "location": "location",
            "rooms": "room"
        }
        
        # 8. Process and insert reviews
        print(f"Importing {len(reviews_to_import)} reviews...")
        
        # We will batch the text embedding to be fast
        batch_size = 50
        for i in range(0, len(reviews_to_import), batch_size):
            batch = reviews_to_import[i:i+batch_size]
            
            texts = [b["text"] for b in batch]
            model_name, dimension, vectors = embed_texts(texts)
            
            for item, vector in zip(batch, vectors):
                offering_id = item["offering_id"]
                pg_h_id = hotel_id_map[offering_id]
                
                # Parse ratings dict
                try:
                    ratings_dict = ast.literal_eval(item["ratings"])
                except Exception:
                    ratings_dict = {}
                    
                overall_rating = float(ratings_dict.get("overall", 5.0))
                
                # Anonymize PII
                anonymized_text = anonymize_pii_local(item["text"])
                
                # Insert review
                cursor.execute(
                    """
                    INSERT INTO reviews (hotel_id, platform_id, external_review_id, author_name, original_rating, normalized_rating, review_title, review_text, language, review_date)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 'en', %s) RETURNING id;
                    """,
                    (pg_h_id, plat_id, item["id"], "TA Guest", overall_rating, overall_rating * 2.0, item["title"], anonymized_text, parse_date(item["date"]))
                )
                pg_rev_id = cursor.fetchone()[0]
                
                # Insert review aspects and sentiment results
                for ta_asp, db_asp_name in ta_aspect_to_db_aspect.items():
                    rating_val = ratings_dict.get(ta_asp)
                    if rating_val is not None:
                        rating_val = float(rating_val)
                        db_asp_id = aspect_name_to_id.get(db_asp_name)
                        if not db_asp_id:
                            continue
                            
                        # Determine sentiment label and score
                        # Scale 1-5: 4, 5 -> positive; 3 -> neutral; 1, 2 -> negative
                        if rating_val >= 4.0:
                            sentiment = "Positive"
                            score = (rating_val - 3.0) / 2.0  # 4 -> 0.5, 5 -> 1.0
                        elif rating_val <= 2.0:
                            sentiment = "Negative"
                            score = (rating_val - 3.0) / 2.0  # 1 -> -1.0, 2 -> -0.5
                        else:
                            sentiment = "Not Mentioned"
                            score = 0.0
                            
                        if sentiment != "Not Mentioned":
                            cursor.execute(
                                """
                                INSERT INTO review_aspects (review_id, aspect_id, extracted_text)
                                VALUES (%s, %s, %s) RETURNING id;
                                """,
                                (pg_rev_id, db_asp_id, anonymized_text[:200] + "...")
                            )
                            ra_id = cursor.fetchone()[0]
                            cursor.execute(
                                """
                                INSERT INTO sentiment_results (review_aspect_id, sentiment_label, sentiment_score, reason)
                                VALUES (%s, %s, %s, %s);
                                """,
                                (ra_id, sentiment, score, f"Ratings value for {ta_asp}: {rating_val}")
                            )
                            
                # Insert embeddings
                vector_str = "[" + ",".join(map(str, vector)) + "]"
                cursor.execute(
                    """
                    INSERT INTO review_embeddings (review_id, embedding_model, embedding)
                    VALUES (%s, %s, %s::vector)
                    ON CONFLICT (review_id, embedding_model)
                    DO UPDATE SET embedding = EXCLUDED.embedding, created_at = NOW();
                    """,
                    (pg_rev_id, model_name.replace("-fallback", ""), vector_str)
                )
                
            conn.commit()
            print(f"Imported batch {i // batch_size + 1}/{((len(reviews_to_import) - 1) // batch_size) + 1} ({min(i + batch_size, len(reviews_to_import))} reviews total)")
            
        print("\n=== IMPORT COMPLETED SUCCESSFULLY ===")
        print(f"Total Hotels Imported: {NUM_HOTELS_TO_IMPORT}")
        print(f"Total Reviews Imported: {len(reviews_to_import)}")
        
        cursor.close()
    except Exception as e:
        print("Error during TripAdvisor data import:", e)
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    main()
