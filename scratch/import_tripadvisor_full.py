import sys
import os
import csv
import ast
import re
import time
from datetime import datetime

# Add project root to path for importing local modules
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))

from src.services.db_service import DBService
from src.services.embedding import embed_texts

# Configuration
OFFERINGS_CSV = "TripAdvisor_Hotel_Reviews/offerings.csv"
REVIEWS_CSV = "TripAdvisor_Hotel_Reviews/reviews.csv"
BATCH_SIZE = 64
CLEAN_START = True
INSERT_ASPECTS = False

def parse_address_info(address_raw):
    """Parses TripAdvisor raw address (dictionary string) to a clean string, city, and country."""
    city = "Unknown"
    country = "USA"
    address_text = address_raw
    if address_raw:
        try:
            addr_dict = ast.literal_eval(address_raw)
            if isinstance(addr_dict, dict):
                city = addr_dict.get("locality", "Unknown")
                street = addr_dict.get("street-address", "")
                region = addr_dict.get("region", "")
                postal = addr_dict.get("postal-code", "")
                parts = [p for p in [street, city, region, postal] if p]
                address_text = ", ".join(parts) if parts else address_raw
        except Exception:
            pass
    return address_text, city, country

def parse_star_rating(val):
    """Converts raw hotel class value to a SMALLINT star rating (1-5)."""
    if not val or not val.strip():
        return None
    try:
        rating = int(round(float(val)))
        if 1 <= rating <= 5:
            return rating
        return None
    except Exception:
        return None

def parse_date(date_str):
    """Parses date string into a Date object."""
    if not date_str:
        return None
    try:
        return datetime.strptime(date_str.strip(), "%Y-%m-%d").date()
    except Exception:
        return None

def anonymize_pii(text):
    """Masks PII including email, phone numbers, and room numbers."""
    if not text:
        return ""
    # Mask Email
    text = re.sub(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', '[EMAIL_MASKED]', text)
    # Mask Phone Numbers (various formats)
    text = re.sub(r'\b(?:\+?84|0)(?:\s*\d){9,10}\b', '[PHONE_MASKED]', text)
    # Mask Room Numbers (room 203, phòng 203, suite 203, etc.)
    room_pattern = r'(?i)\b(?:room|phòng|suite|#)\s*\d{2,4}\b'
    text = re.sub(room_pattern, '[ROOM_MASKED]', text)
    return text

def main():
    print("=== STARTING FULL TRIPADVISOR DATA IMPORT ===")
    start_time = time.time()
    
    conn = DBService.get_connection()
    if not conn:
        print("Error: Could not connect to PostgreSQL database.")
        sys.exit(1)
        
    try:
        cursor = conn.cursor()
        
        # 1. Fetch aspects from database to construct dynamic name-to-id mapping (if aspects needed)
        cursor.execute("SELECT id, name FROM aspects;")
        db_aspects = cursor.fetchall()
        aspect_name_to_id = {name: aid for aid, name in db_aspects}
        
        # 2. Get or create specific TripAdvisor Organization
        cursor.execute("SELECT id FROM organizations WHERE name = 'TripAdvisor Org' LIMIT 1;")
        row = cursor.fetchone()
        if row:
            org_id = row[0]
        else:
            cursor.execute("INSERT INTO organizations (name, plan, status) VALUES ('TripAdvisor Org', 'enterprise', 'active') RETURNING id;")
            org_id = cursor.fetchone()[0]
            conn.commit()
        print(f"Using TripAdvisor Organization ID: {org_id}")
        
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
        print(f"Using TripAdvisor Platform ID: {plat_id}")
        
        # 4. Clean start logic
        if CLEAN_START:
            print("CLEAN_START is True. Cleaning up existing TripAdvisor data in proper dependency order...")
            
            # Delete review_embeddings
            cursor.execute(
                """
                DELETE FROM review_embeddings 
                WHERE review_id IN (SELECT id FROM reviews WHERE platform_id = %s);
                """,
                (plat_id,)
            )
            
            # Delete sentiment_results
            cursor.execute(
                """
                DELETE FROM sentiment_results 
                WHERE review_aspect_id IN (
                    SELECT id FROM review_aspects WHERE review_id IN (SELECT id FROM reviews WHERE platform_id = %s)
                );
                """,
                (plat_id,)
            )
            
            # Delete review_aspects
            cursor.execute(
                """
                DELETE FROM review_aspects 
                WHERE review_id IN (SELECT id FROM reviews WHERE platform_id = %s);
                """,
                (plat_id,)
            )
            
            # Delete reviews
            cursor.execute("DELETE FROM reviews WHERE platform_id = %s;", (plat_id,))
            
            # Delete hotels
            cursor.execute("DELETE FROM hotels WHERE organization_id = %s;", (org_id,))
            
            conn.commit()
            print("Cleanup completed successfully.")
            
        # Load existing hotels for TripAdvisor Org to map offering name -> pg hotel id (prevents duplicate hotels)
        cursor.execute("SELECT id, name FROM hotels WHERE organization_id = %s;", (org_id,))
        hotel_name_to_id = {name: hid for hid, name in cursor.fetchall()}
        
        # 5. Load offerings from offerings.csv
        offerings = {}
        if not os.path.exists(OFFERINGS_CSV):
            print(f"Error: offerings file not found at {OFFERINGS_CSV}")
            sys.exit(1)
            
        print(f"Reading offerings from {OFFERINGS_CSV}...")
        with open(OFFERINGS_CSV, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                off_id = row["id"]
                offerings[off_id] = {
                    "name": row["name"],
                    "address": row["address"],
                    "hotel_class": row.get("hotel_class")
                }
        print(f"Loaded {len(offerings)} offerings from offerings.csv.")
        
        # 6. Insert hotels
        offering_id_to_pg_hotel_id = {}
        total_hotels_imported = 0
        
        print("Processing hotels...")
        for off_id, info in offerings.items():
            name = info["name"]
            if name in hotel_name_to_id:
                offering_id_to_pg_hotel_id[off_id] = hotel_name_to_id[name]
            else:
                address_text, city, country = parse_address_info(info["address"])
                star_rating = parse_star_rating(info["hotel_class"])
                cursor.execute(
                    """
                    INSERT INTO hotels (organization_id, name, address, star_rating, city, country, status)
                    VALUES (%s, %s, %s, %s, %s, %s, 'active') RETURNING id;
                    """,
                    (org_id, name, address_text, star_rating, city, country)
                )
                pg_h_id = cursor.fetchone()[0]
                hotel_name_to_id[name] = pg_h_id
                offering_id_to_pg_hotel_id[off_id] = pg_h_id
                total_hotels_imported += 1
                
        conn.commit()
        print(f"Hotel insertion complete. Imported {total_hotels_imported} new hotels. (Total unique hotels in DB: {len(hotel_name_to_id)})")
        
        # 7. Process reviews from reviews.csv using streaming & batching
        if not os.path.exists(REVIEWS_CSV):
            print(f"Error: reviews file not found at {REVIEWS_CSV}")
            sys.exit(1)
            
        ta_aspect_to_db_aspect = {
            "service": "service",
            "cleanliness": "room",
            "value": "value",
            "location": "location",
            "rooms": "room"
        }
        
        total_rows_read = 0
        total_reviews_imported = 0
        total_reviews_skipped = 0
        
        # Keep track of unique external IDs processed in this script execution to prevent in-file duplicates
        processed_external_ids = set()
        
        # Buffer to accumulate batch rows
        batch_rows = []
        embedding_model_name = "unknown"
        embedding_dimension = 0
        
        print(f"Starting reviews import streaming from {REVIEWS_CSV} (Batch size: {BATCH_SIZE})...")
        
        def process_batch(batch):
            nonlocal total_reviews_imported, total_reviews_skipped, embedding_model_name, embedding_dimension
            
            # Step A: Filter out duplicates already in the DB (only if CLEAN_START = False)
            if not CLEAN_START:
                ext_ids = [r["id"] for r in batch]
                placeholders = ",".join(["%s"] * len(ext_ids))
                cursor.execute(
                    f"SELECT external_review_id FROM reviews WHERE platform_id = %s AND external_review_id IN ({placeholders});",
                    (plat_id, *ext_ids)
                )
                existing_db_ids = {r[0] for r in cursor.fetchall()}
                valid_batch = [r for r in batch if r["id"] not in existing_db_ids]
                total_reviews_skipped += (len(batch) - len(valid_batch))
            else:
                valid_batch = batch
                
            if not valid_batch:
                return
                
            # Step B: Mask PII on valid reviews
            anonymized_texts = []
            for r in valid_batch:
                anonymized_texts.append(anonymize_pii(r["text"]))
                
            # Step C: Generate Embeddings
            model, dim, vectors = embed_texts(anonymized_texts)
            embedding_model_name = model.replace("-fallback", "")
            embedding_dimension = dim
            
            # Step D: Insert reviews and embeddings
            for r, anon_text, vector in zip(valid_batch, anonymized_texts, vectors):
                pg_h_id = offering_id_to_pg_hotel_id[r["offering_id"]]
                
                # Parse ratings
                try:
                    ratings_dict = ast.literal_eval(r["ratings"])
                except Exception:
                    ratings_dict = {}
                overall_rating = float(ratings_dict.get("overall", 5.0))
                normalized_rating = overall_rating * 2.0
                
                review_date = parse_date(r["date"])
                
                # Insert review
                cursor.execute(
                    """
                    INSERT INTO reviews (hotel_id, platform_id, external_review_id, author_name, original_rating, normalized_rating, review_title, review_text, language, review_date, processing_status, is_duplicate)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 'en', %s, 'pending', false) RETURNING id;
                    """,
                    (
                        pg_h_id,
                        plat_id,
                        r["id"],
                        "TA Guest",
                        overall_rating,
                        normalized_rating,
                        r["title"],
                        anon_text,
                        review_date
                    )
                )
                pg_rev_id = cursor.fetchone()[0]
                
                # Option to insert aspects and sentiment results if enabled
                if INSERT_ASPECTS:
                    for ta_asp, db_asp_name in ta_aspect_to_db_aspect.items():
                        rating_val = ratings_dict.get(ta_asp)
                        if rating_val is not None:
                            rating_val = float(rating_val)
                            db_asp_id = aspect_name_to_id.get(db_asp_name)
                            if not db_asp_id:
                                continue
                            
                            # Scale 1-5: 4, 5 -> positive; 3 -> neutral; 1, 2 -> negative
                            if rating_val >= 4.0:
                                sentiment = "Positive"
                                score = (rating_val - 3.0) / 2.0
                            elif rating_val <= 2.0:
                                sentiment = "Negative"
                                score = (rating_val - 3.0) / 2.0
                            else:
                                sentiment = "Not Mentioned"
                                score = 0.0
                                
                            if sentiment != "Not Mentioned":
                                cursor.execute(
                                    """
                                    INSERT INTO review_aspects (review_id, aspect_id, extracted_text)
                                    VALUES (%s, %s, %s) RETURNING id;
                                    """,
                                    (pg_rev_id, db_asp_id, anon_text[:200] + "...")
                                )
                                ra_id = cursor.fetchone()[0]
                                cursor.execute(
                                    """
                                    INSERT INTO sentiment_results (review_aspect_id, sentiment_label, sentiment_score, reason)
                                    VALUES (%s, %s, %s, %s);
                                    """,
                                    (ra_id, sentiment, score, f"Ratings value for {ta_asp}: {rating_val}")
                                )
                                
                # Insert review embedding
                vector_str = "[" + ",".join(map(str, vector)) + "]"
                cursor.execute(
                    """
                    INSERT INTO review_embeddings (review_id, embedding_model, embedding)
                    VALUES (%s, %s, %s::vector)
                    ON CONFLICT (review_id, embedding_model)
                    DO UPDATE SET embedding = EXCLUDED.embedding, created_at = NOW();
                    """,
                    (pg_rev_id, embedding_model_name, vector_str)
                )
                
                total_reviews_imported += 1
                
            # Commit the batch transaction
            conn.commit()
            
        # Stream the CSV rows memory-efficiently
        with open(REVIEWS_CSV, mode="r", encoding="utf-8", errors="ignore") as f:
            reader = csv.DictReader(f)
            
            for row in reader:
                total_rows_read += 1
                offering_id = row["offering_id"]
                ext_id = row["id"]
                
                # Check 1: Must belong to a valid offering
                if offering_id not in offering_id_to_pg_hotel_id:
                    total_reviews_skipped += 1
                    continue
                    
                # Check 2: Skip in-file duplicate external IDs
                if ext_id in processed_external_ids:
                    total_reviews_skipped += 1
                    continue
                processed_external_ids.add(ext_id)
                
                batch_rows.append(row)
                
                if len(batch_rows) >= BATCH_SIZE:
                    process_batch(batch_rows)
                    batch_rows = []
                    
                    # Print progress log periodically
                    elapsed = time.time() - start_time
                    speed = total_reviews_imported / elapsed if elapsed > 0 else 0
                    print(
                        f"Progress: Read {total_rows_read} rows | "
                        f"Imported {total_reviews_imported} reviews | "
                        f"Skipped {total_reviews_skipped} reviews | "
                        f"Speed: {speed:.1f} reviews/sec | "
                        f"Elapsed: {elapsed/60:.1f} min"
                    )
            
            # Process remaining rows
            if batch_rows:
                process_batch(batch_rows)
                
        # Final Commit
        conn.commit()
        
        duration = time.time() - start_time
        print("\n=== IMPORT COMPLETED SUCCESSFULLY ===")
        print(f"Total time elapsed: {duration/60:.2f} minutes")
        print(f"Total rows read from reviews.csv: {total_rows_read}")
        print(f"Total new reviews imported: {total_reviews_imported}")
        print(f"Total reviews skipped: {total_reviews_skipped}")
        print(f"Total hotels imported: {total_hotels_imported}")
        print(f"Embedding model used: {embedding_model_name}")
        print(f"Embedding dimension: {embedding_dimension}")
        
        cursor.close()
    except Exception as e:
        print("\nError occurred during TripAdvisor import:", e)
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    main()
