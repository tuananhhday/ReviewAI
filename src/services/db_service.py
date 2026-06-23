import json
import os
import logging
from typing import Any, Dict, List, Optional
from src.config import get_settings

logger = logging.getLogger("ReviewMind-DB-Service")

try:
    import psycopg2
    from psycopg2.extras import RealDictCursor
    HAS_PSYCOPG2 = True
except ImportError:
    HAS_PSYCOPG2 = False
    logger.warning("psycopg2 is not installed. PostgreSQL queries will be disabled.")


class DBService:
    @staticmethod
    def get_connection():
        """Get a raw PostgreSQL connection if configured and available."""
        if not HAS_PSYCOPG2:
            return None
        
        settings = get_settings()
        db_url = settings.database_url
        if not db_url or not (db_url.startswith("postgresql://") or db_url.startswith("postgres://")):
            # Try to read backend/.env if root .env has placeholder
            try:
                backend_env_path = os.path.join(os.getcwd(), "backend", ".env")
                if os.path.exists(backend_env_path):
                    with open(backend_env_path, "r") as f:
                        lines = f.readlines()
                    env_vars = {}
                    for line in lines:
                        if "=" in line and not line.strip().startswith("#"):
                            k, v = line.strip().split("=", 1)
                            env_vars[k.strip()] = v.strip().strip('"').strip("'")
                    
                    if "DB_DATABASE" in env_vars:
                        host = env_vars.get("DB_HOST", "localhost")
                        port = env_vars.get("DB_PORT", "5432")
                        user = env_vars.get("DB_USERNAME", "postgres")
                        pw = env_vars.get("DB_PASSWORD", "password")
                        dbname = env_vars["DB_DATABASE"]
                        db_url = f"postgresql://{user}:{pw}@{host}:{port}/{dbname}"
            except Exception as e:
                logger.warning(f"Failed to read backend/.env file: {e}")

        if not db_url or not (db_url.startswith("postgresql://") or db_url.startswith("postgres://")):
            return None

        # Clean the connection string if it contains placeholders
        if "user:password@localhost:5432/dbname" in db_url:
            # Fallback to local default container db details from project memex
            db_url = "postgresql://postgres:123456@localhost:5432/ai20k_193_review_intelligence"

        try:
            conn = psycopg2.connect(db_url, connect_timeout=3)
            return conn
        except Exception as e:
            logger.warning(f"Failed to connect to PostgreSQL at {db_url}: {e}")
            return None

    @staticmethod
    def load_local_json() -> Dict[str, Any]:
        """Load the local JSON database as a fallback."""
        db_file = "./data/analyzed_reviews.json"
        if not os.path.exists(db_file):
            return {}
        try:
            with open(db_file, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            logger.error(f"Error reading local JSON database: {e}")
            return {}

    @classmethod
    def query_data(cls, hotel_id: Optional[str], intent: str, filters: Dict[str, Any]) -> Dict[str, Any]:
        """Query data based on intent and filters, using PostgreSQL if available, otherwise JSON fallback."""
        conn = cls.get_connection()
        is_postgres = False
        
        # Determine if we should cast hotel_id to int for postgres
        pg_hotel_id = None
        if conn and hotel_id:
            try:
                pg_hotel_id = int(hotel_id)
                is_postgres = True
            except ValueError:
                # If hotel_id is a string like 'test_resort_danang_999', it is for tests, so use JSON fallback
                logger.info(f"hotel_id '{hotel_id}' is non-numeric. Falling back to local JSON database.")
                conn.close()
                conn = None

        if is_postgres and conn:
            try:
                return cls._query_postgres(conn, pg_hotel_id, intent, filters)
            except Exception as e:
                logger.error(f"PostgreSQL query failed, falling back to JSON. Error: {e}")
                if conn:
                    conn.close()
                return cls._query_json(hotel_id, intent, filters)
        else:
            return cls._query_json(hotel_id, intent, filters)

    @classmethod
    def _query_postgres(cls, conn, hotel_id: int, intent: str, filters: Dict[str, Any]) -> Dict[str, Any]:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        result = {}
        try:
            if intent == "REVIEW_COUNT":
                # Total reviews
                cursor.execute(
                    "SELECT COUNT(*) as total_reviews FROM reviews WHERE hotel_id = %s",
                    (hotel_id,)
                )
                total = cursor.fetchone()["total_reviews"]

                # Analyzed reviews
                cursor.execute(
                    "SELECT COUNT(*) as analyzed_reviews FROM reviews WHERE hotel_id = %s AND (processing_status = 'completed' OR processing_status = 'analyzed')",
                    (hotel_id,)
                )
                analyzed = cursor.fetchone()["analyzed_reviews"]

                # Average rating
                cursor.execute(
                    "SELECT AVG(normalized_rating) as avg_rating FROM reviews WHERE hotel_id = %s",
                    (hotel_id,)
                )
                avg = cursor.fetchone()["avg_rating"]
                avg_rating = float(avg) if avg is not None else 0.0

                result = {
                    "totalReviews": total,
                    "analyzedReviews": analyzed,
                    "averageRating": round(avg_rating, 2)
                }

            elif intent == "NEGATIVE_REVIEWS":
                rating_threshold = filters.get("rating_threshold", 6.5)
                cursor.execute(
                    "SELECT id as review_id, review_text, normalized_rating as rating, platform_id, review_date FROM reviews WHERE hotel_id = %s AND normalized_rating <= %s ORDER BY review_date DESC LIMIT 50",
                    (hotel_id, rating_threshold)
                )
                reviews = cursor.fetchall()
                # Get platform name
                for rev in reviews:
                    rev["rating"] = float(rev["rating"]) if rev["rating"] is not None else 0.0
                    rev["review_date"] = str(rev["review_date"]) if rev["review_date"] else ""
                    if rev.get("platform_id"):
                        cursor.execute("SELECT name FROM platforms WHERE id = %s", (rev["platform_id"],))
                        plat = cursor.fetchone()
                        rev["platform"] = plat["name"] if plat else "Unknown"
                    else:
                        rev["platform"] = "Unknown"
                result = {"reviews": reviews}

            elif intent == "POSITIVE_ASPECTS":
                cursor.execute(
                    """
                    SELECT r.id as review_id, r.review_text, a.name as aspect_name, sr.sentiment_score, sr.sentiment_label, sr.reason
                    FROM reviews r
                    JOIN review_aspects ra ON ra.review_id = r.id
                    JOIN aspects a ON a.id = ra.aspect_id
                    JOIN sentiment_results sr ON sr.review_aspect_id = ra.id
                    WHERE r.hotel_id = %s AND LOWER(sr.sentiment_label) = 'positive'
                    ORDER BY r.review_date DESC LIMIT 50
                    """,
                    (hotel_id,)
                )
                aspects = cursor.fetchall()
                for asp in aspects:
                    asp["sentiment_score"] = float(asp["sentiment_score"]) if asp["sentiment_score"] is not None else 0.0
                result = {"positive_aspects": aspects}

            elif intent == "ASPECT_ANALYSIS":
                aspect_filter = filters.get("aspect")
                if aspect_filter:
                    aspect_mapping = {
                        "Room.Amenities": "room",
                        "Food.Beverage": "food",
                        "Service.Staff": "service",
                        "CheckIn.CheckOut": "checkin",
                        "Location.Transportation": "location",
                        "Value": "value",
                        "Cleanliness.Security": "room"
                    }
                    db_aspect = aspect_mapping.get(aspect_filter, aspect_filter.lower() if aspect_filter else None)
                    cursor.execute(
                        """
                        SELECT r.id as review_id, r.review_text, a.name as aspect_name, sr.sentiment_label, sr.sentiment_score, sr.reason
                        FROM reviews r
                        JOIN review_aspects ra ON ra.review_id = r.id
                        JOIN aspects a ON a.id = ra.aspect_id
                        JOIN sentiment_results sr ON sr.review_aspect_id = ra.id
                        WHERE r.hotel_id = %s AND (a.name = %s OR a.name = %s)
                        ORDER BY r.review_date DESC LIMIT 50
                        """,
                        (hotel_id, aspect_filter, db_aspect)
                    )
                    aspects = cursor.fetchall()
                    for asp in aspects:
                        asp["sentiment_score"] = float(asp["sentiment_score"]) if asp["sentiment_score"] is not None else 0.0
                    result = {"aspect_analysis": aspects}
                else:
                    cursor.execute(
                        """
                        SELECT r.id as review_id, r.review_text, a.name as aspect_name, sr.sentiment_label, sr.sentiment_score, sr.reason
                        FROM reviews r
                        JOIN review_aspects ra ON ra.review_id = r.id
                        JOIN aspects a ON a.id = ra.aspect_id
                        JOIN sentiment_results sr ON sr.review_aspect_id = ra.id
                        WHERE r.hotel_id = %s
                        ORDER BY r.review_date DESC LIMIT 50
                        """,
                        (hotel_id,)
                    )
                    aspects = cursor.fetchall()
                    for asp in aspects:
                        asp["sentiment_score"] = float(asp["sentiment_score"]) if asp["sentiment_score"] is not None else 0.0
                    result = {"aspect_analysis": aspects}

            elif intent == "EVIDENCE_QUOTES":
                cursor.execute(
                    "SELECT id as review_id, review_text, normalized_rating as rating, platform_id, review_date FROM reviews WHERE hotel_id = %s ORDER BY review_date DESC LIMIT 50",
                    (hotel_id,)
                )
                reviews = cursor.fetchall()
                for rev in reviews:
                    rev["rating"] = float(rev["rating"]) if rev["rating"] is not None else 0.0
                    rev["review_date"] = str(rev["review_date"]) if rev["review_date"] else ""
                    if rev.get("platform_id"):
                        cursor.execute("SELECT name FROM platforms WHERE id = %s", (rev["platform_id"],))
                        plat = cursor.fetchone()
                        rev["platform"] = plat["name"] if plat else "Unknown"
                    else:
                        rev["platform"] = "Unknown"
                result = {"reviews": reviews}

            elif intent == "COMPETITOR_COMPARISON":
                cursor.execute(
                    """
                    SELECT cc.*, h.name as competitor_name, a.name as aspect_name
                    FROM competitor_comparisons cc
                    JOIN competitor_hotels h ON h.id = cc.competitor_hotel_id
                    LEFT JOIN aspects a ON a.id = cc.aspect_id
                    WHERE cc.hotel_id = %s
                    ORDER BY cc.comparison_date DESC LIMIT 50
                    """,
                    (hotel_id,)
                )
                comparisons = cursor.fetchall()
                for comp in comparisons:
                    for k in ["hotel_score", "competitor_score", "score_gap"]:
                        if comp.get(k) is not None:
                            comp[k] = float(comp[k])
                    comp["comparison_date"] = str(comp["comparison_date"]) if comp.get("comparison_date") else ""
                result = {"competitor_comparisons": comparisons}

            else:
                result = {}

            return result
        finally:
            cursor.close()
            conn.close()

    @classmethod
    def _query_json(cls, hotel_id: Optional[str], intent: str, filters: Dict[str, Any]) -> Dict[str, Any]:
        db = cls.load_local_json()
        hotel_data = db.get(hotel_id or "", {})
        reviews_list = []
        
        # Convert JSON structure to a list of dict reviews
        for rid, rev in hotel_data.items():
            aspects_mapped = []
            for asp in rev.get("aspects", []):
                aspects_mapped.append({
                    "aspect_name": asp.get("aspect"),
                    "sentiment_label": asp.get("sentiment"),
                    "sentiment_score": asp.get("score"),
                    "reason": asp.get("evidence")
                })
            
            reviews_list.append({
                "review_id": rid,
                "review_text": rev.get("original_text", ""),
                "rating": rev.get("rating", 8.0),  # Default rating if missing
                "platform": rev.get("source", "Unknown"),
                "review_date": rev.get("date", ""),
                "aspects": aspects_mapped
            })

        if intent == "REVIEW_COUNT":
            total = len(reviews_list)
            analyzed = total
            ratings = [r["rating"] for r in reviews_list if r["rating"] is not None]
            avg_rating = sum(ratings) / len(ratings) if ratings else 0.0
            return {
                "totalReviews": total,
                "analyzedReviews": analyzed,
                "averageRating": round(avg_rating, 2)
            }

        elif intent == "NEGATIVE_REVIEWS":
            threshold = filters.get("rating_threshold", 6.5)
            filtered = [r for r in reviews_list if r["rating"] is not None and r["rating"] <= threshold]
            return {"reviews": filtered[:50]}

        elif intent == "POSITIVE_ASPECTS":
            positives = []
            for r in reviews_list:
                for asp in r["aspects"]:
                    label = asp.get("sentiment_label")
                    if label and str(label).lower() == "positive":
                        positives.append({
                            "review_id": r["review_id"],
                            "review_text": r["review_text"],
                            "aspect_name": asp["aspect_name"],
                            "sentiment_score": asp["sentiment_score"],
                            "sentiment_label": "Positive",
                            "reason": asp["reason"]
                        })
            return {"positive_aspects": positives[:50]}

        elif intent == "ASPECT_ANALYSIS":
            aspect_filter = filters.get("aspect")
            aspect_mapping = {
                "Room.Amenities": "room",
                "Food.Beverage": "food",
                "Service.Staff": "service",
                "CheckIn.CheckOut": "checkin",
                "Location.Transportation": "location",
                "Value": "value",
                "Cleanliness.Security": "room"
            }
            db_aspect = aspect_mapping.get(aspect_filter, aspect_filter.lower() if aspect_filter else None)
            matched = []
            for r in reviews_list:
                for asp in r["aspects"]:
                    name = asp.get("aspect_name")
                    if not aspect_filter or (name == aspect_filter or name == db_aspect):
                        matched.append({
                            "review_id": r["review_id"],
                            "review_text": r["review_text"],
                            "aspect_name": asp["aspect_name"],
                            "sentiment_label": asp["sentiment_label"],
                            "sentiment_score": asp["sentiment_score"],
                            "reason": asp["reason"]
                        })
            return {"aspect_analysis": matched[:50]}

        elif intent == "EVIDENCE_QUOTES":
            return {"reviews": reviews_list[:50]}

        elif intent == "COMPETITOR_COMPARISON":
            # For JSON database, return mock comparison data
            return {
                "competitor_comparisons": [
                    {
                        "competitor_name": "Competitor Palace Resort",
                        "aspect_name": "Room.Amenities",
                        "hotel_score": 8.50,
                        "competitor_score": 7.80,
                        "score_gap": 0.70,
                        "comparison_date": "2026-06-17"
                    },
                    {
                        "competitor_name": "Competitor Palace Resort",
                        "aspect_name": "Food.Beverage",
                        "hotel_score": 7.90,
                        "competitor_score": 8.10,
                        "score_gap": -0.20,
                        "comparison_date": "2026-06-17"
                    }
                ]
            }

        return {}

    @classmethod
    def get_review_by_id(cls, review_id: str) -> Optional[Dict[str, Any]]:
        """Fetch a single review by its ID from Postgres or JSON fallback."""
        conn = cls.get_connection()
        if conn:
            cursor = conn.cursor(cursor_factory=RealDictCursor)
            try:
                cursor.execute(
                    """
                    SELECT r.id as review_id, r.review_text, r.normalized_rating as rating, p.name as platform, r.review_date
                    FROM reviews r
                    JOIN platforms p ON p.id = r.platform_id
                    WHERE r.id = %s
                    """,
                    (review_id,)
                )
                row = cursor.fetchone()
                if row:
                    # Fetch aspects/sentiment
                    cursor.execute(
                        """
                        SELECT a.name as aspect_name, sr.sentiment_label, sr.sentiment_score, sr.reason
                        FROM review_aspects ra
                        JOIN aspects a ON a.id = ra.aspect_id
                        LEFT JOIN sentiment_results sr ON sr.review_aspect_id = ra.id
                        WHERE ra.review_id = %s
                        """,
                        (row["review_id"],)
                    )
                    aspects = cursor.fetchall()
                    aspects_mapped = []
                    for asp in aspects:
                        aspects_mapped.append({
                            "aspect_name": asp["aspect_name"],
                            "sentiment_label": asp["sentiment_label"],
                            "sentiment_score": float(asp["sentiment_score"]) if asp["sentiment_score"] is not None else 0.0,
                            "reason": asp["reason"]
                        })
                    
                    return {
                        "review_id": str(row["review_id"]),
                        "review_text": row["review_text"],
                        "rating": float(row["rating"]) if row["rating"] is not None else 0.0,
                        "platform": row["platform"],
                        "review_date": str(row["review_date"]) if row["review_date"] else "",
                        "aspects": aspects_mapped
                    }
            except Exception as e:
                logger.error(f"Error fetching review {review_id} from PostgreSQL: {e}")
            finally:
                cursor.close()
                conn.close()

        # JSON fallback
        db = cls.load_local_json()
        for h_id, hotel_data in db.items():
            if review_id in hotel_data:
                rev = hotel_data[review_id]
                aspects_mapped = []
                for asp in rev.get("aspects", []):
                    aspects_mapped.append({
                        "aspect_name": asp.get("aspect"),
                        "sentiment_label": asp.get("sentiment"),
                        "sentiment_score": asp.get("score"),
                        "reason": asp.get("evidence")
                    })
                return {
                    "review_id": review_id,
                    "review_text": rev.get("original_text", ""),
                    "rating": rev.get("rating", 8.0),
                    "platform": rev.get("source", "Unknown"),
                    "review_date": rev.get("date", ""),
                    "aspects": aspects_mapped
                }
        return None

    @classmethod
    def hybrid_retrieval(cls, hotel_id: str, query_text: str, aspect: Optional[str] = None, platform: Optional[str] = None, rating_threshold: Optional[float] = None, limit: int = 5) -> List[Dict[str, Any]]:
        """Perform semantic hybrid RAG vector search combined with metadata filters."""
        from src.services.retrieval import RetrievalService
        return RetrievalService.hybrid_retrieval(hotel_id, query_text, aspect, platform, rating_threshold, limit)

    @classmethod
    def get_issue_clusters(cls, hotel_id: Optional[str]) -> List[Dict[str, Any]]:
        """Fetch issue clusters for a hotel from Postgres or JSON fallback."""
        conn = cls.get_connection()
        is_postgres = False
        pg_hotel_id = None
        if conn and hotel_id:
            try:
                pg_hotel_id = int(hotel_id)
                is_postgres = True
            except ValueError:
                conn.close()
                conn = None

        if is_postgres and conn:
            try:
                cursor = conn.cursor(cursor_factory=RealDictCursor)
                cursor.execute(
                    """
                    SELECT id as cluster_id, issue_name as cluster_name, severity_level, status, review_count, 
                           impact_score as priority_score, issue_summary as cluster_summary
                    FROM issue_clusters
                    WHERE hotel_id = %s
                    ORDER BY impact_score DESC
                    """,
                    (str(pg_hotel_id),)
                )
                rows = cursor.fetchall()
                cursor.close()
                conn.close()
                return [dict(row) for row in rows]
            except Exception as e:
                logger.error(f"PostgreSQL fetch issue clusters failed: {e}")
                if conn:
                    conn.close()
                # Fallback to JSON
                
        # JSON fallback
        db = cls.load_local_json()
        hotel_data = db.get(hotel_id or "", {})
        errors = []
        for rid, rev in hotel_data.items():
            for asp in rev.get("aspects", []):
                if asp.get("sentiment") == "Negative":
                    errors.append({
                        "feedback_id": rid,
                        "error_description": asp.get("evidence") or rev.get("original_text", ""),
                        "impact_score": 3
                    })
        
        if not errors:
            return []
            
        from src.services.error_clustering import ErrorClusteringService
        try:
            clusters = ErrorClusteringService.cluster_errors(errors)
            return clusters
        except Exception as e:
            logger.warning(f"Failed to cluster errors in JSON fallback: {e}")
            return []

    @classmethod
    def save_chat_history(cls, session_id: str, hotel_id: str, messages: list, summary: str = ""):
        """Save serialized chat history and summary in Postgres or fallback local JSON."""
        from langchain_core.messages import message_to_dict
        serialized_messages = [message_to_dict(msg) for msg in messages]

        conn = cls.get_connection()
        if conn:
            cursor = conn.cursor()
            try:
                # Ensure chatbot_memory table exists
                cursor.execute(
                    """
                    CREATE TABLE IF NOT EXISTS chatbot_memory (
                        session_id VARCHAR(255) PRIMARY KEY,
                        hotel_id VARCHAR(255),
                        messages JSONB NOT NULL,
                        summary TEXT,
                        updated_at TIMESTAMPTZ DEFAULT NOW()
                    )
                    """
                )
                conn.commit()

                # Upsert chat memory
                cursor.execute(
                    """
                    INSERT INTO chatbot_memory (session_id, hotel_id, messages, summary, updated_at)
                    VALUES (%s, %s, %s, %s, NOW())
                    ON CONFLICT (session_id)
                    DO UPDATE SET hotel_id = EXCLUDED.hotel_id, messages = EXCLUDED.messages, summary = EXCLUDED.summary, updated_at = NOW()
                    """,
                    (session_id, hotel_id, json.dumps(serialized_messages), summary)
                )
                conn.commit()
            except Exception as e:
                logger.error(f"Error saving chat history to Postgres: {e}")
                conn.rollback()
                cls._save_chat_history_json(session_id, hotel_id, serialized_messages, summary)
            finally:
                cursor.close()
                conn.close()
        else:
            cls._save_chat_history_json(session_id, hotel_id, serialized_messages, summary)

    @classmethod
    def _save_chat_history_json(cls, session_id: str, hotel_id: str, serialized_messages: list, summary: str):
        filepath = "./data/chatbot_memory.json"
        if not os.path.exists(filepath):
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            db = {}
        else:
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    db = json.load(f)
            except Exception:
                db = {}

        db[session_id] = {
            "hotel_id": hotel_id,
            "messages": serialized_messages,
            "summary": summary
        }
        try:
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(db, f, ensure_ascii=False, indent=2)
        except Exception as e:
            logger.error(f"Error writing local chat memory JSON: {e}")

    @classmethod
    def get_chat_history(cls, session_id: str) -> tuple[list, str]:
        """Retrieve message history and summary for a session."""
        from langchain_core.messages import messages_from_dict

        conn = cls.get_connection()
        if conn:
            cursor = conn.cursor(cursor_factory=RealDictCursor)
            try:
                cursor.execute(
                    "SELECT messages, summary FROM chatbot_memory WHERE session_id = %s",
                    (session_id,)
                )
                row = cursor.fetchone()
                if row:
                    msgs_dict = row["messages"]
                    if isinstance(msgs_dict, str):
                        msgs_dict = json.loads(msgs_dict)
                    messages = messages_from_dict(msgs_dict)
                    summary = row["summary"] or ""
                    return messages, summary
            except Exception as e:
                logger.error(f"Error getting chat history from Postgres: {e}")
            finally:
                cursor.close()
                conn.close()

        # JSON fallback
        filepath = "./data/chatbot_memory.json"
        if os.path.exists(filepath):
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    db = json.load(f)
                if session_id in db:
                    data = db[session_id]
                    messages = messages_from_dict(data["messages"])
                    summary = data.get("summary", "")
                    return messages, summary
            except Exception as e:
                logger.error(f"Error reading local chat memory JSON: {e}")
        return [], ""
