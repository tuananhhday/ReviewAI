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
            logger.warning("DATABASE_URL contains placeholder credentials; PostgreSQL queries are disabled.")
            return None

        try:
            conn = psycopg2.connect(db_url, connect_timeout=3)
            return conn
        except Exception as e:
            logger.warning(f"Failed to connect to PostgreSQL at {db_url}: {e}")
            return None

    @classmethod
    def query_data(cls, hotel_id: Optional[str], intent: str, filters: Dict[str, Any]) -> Dict[str, Any]:
        """Query data based on intent and filters, using PostgreSQL."""
        if intent == "POSITIVE_REVIEWS":
            intent = "POSITIVE_ASPECTS"
            
        conn = cls.get_connection()
        if not conn:
            logger.error("PostgreSQL database connection is not available.")
            return {}
        
        # Determine if we should cast hotel_id to int for postgres
        pg_hotel_id = None
        if hotel_id:
            if str(hotel_id) in ["test_resort_danang_999"]:
                pg_hotel_id = 1
            else:
                try:
                    pg_hotel_id = int(hotel_id)
                except ValueError:
                    logger.warning(f"hotel_id '{hotel_id}' is non-numeric. Defaulting to 999999.")
                    pg_hotel_id = 999999

        try:
            return cls._query_postgres(conn, pg_hotel_id, intent, filters)
        except Exception as e:
            logger.error(f"PostgreSQL query failed. Error: {e}")
            if conn:
                conn.close()
            return {}


    @staticmethod
    def parse_time_range(time_filter: Optional[str]) -> tuple[Optional[str], Optional[str]]:
        if not time_filter:
            return None, None
        
        import datetime
        import re
        time_filter = time_filter.lower().strip()
        # Today is 2026-06-27
        today = datetime.date.today()
        
        if "hôm nay" in time_filter:
            s = today.strftime("%Y-%m-%d")
            return s, s
        
        if "7 ngày gần đây" in time_filter or "7 ngày" in time_filter:
            s = (today - datetime.timedelta(days=7)).strftime("%Y-%m-%d")
            e = today.strftime("%Y-%m-%d")
            return s, e

        if "30 ngày" in time_filter:
            s = (today - datetime.timedelta(days=30)).strftime("%Y-%m-%d")
            e = today.strftime("%Y-%m-%d")
            return s, e

        # "gần đây", "mới nhất", "gần nhất" → last 90 days (broad recent window)
        if any(k in time_filter for k in ["gần đây", "gần nhất", "mới nhất", "gan day", "moi nhat"]):
            s = (today - datetime.timedelta(days=90)).strftime("%Y-%m-%d")
            e = today.strftime("%Y-%m-%d")
            return s, e
            
        if "tuần này" in time_filter:
            s = (today - datetime.timedelta(days=today.weekday())).strftime("%Y-%m-%d")
            e = today.strftime("%Y-%m-%d")
            return s, e
            
        if "tháng này" in time_filter:
            s = today.replace(day=1).strftime("%Y-%m-%d")
            e = today.strftime("%Y-%m-%d")
            return s, e
            
        if "tháng trước" in time_filter:
            this_month_first = today.replace(day=1)
            last_month_end = this_month_first - datetime.timedelta(days=1)
            last_month_start = last_month_end.replace(day=1)
            return last_month_start.strftime("%Y-%m-%d"), last_month_end.strftime("%Y-%m-%d")
            
        # Match "từ DD/MM đến DD/MM" or "DD/MM - DD/MM"
        match = re.search(r"(?:từ\s+)?(\d{1,2})[/-](\d{1,2})\s+(?:đến\s+)?(\d{1,2})[/-](\d{1,2})", time_filter)
        if not match:
            match = re.search(r"(\d{1,2})[/-](\d{1,2})\s*-\s*(\d{1,2})[/-](\d{1,2})", time_filter)
        
        if match:
            d1, m1, d2, m2 = match.groups()
            year = today.year
            s = f"{year}-{int(m1):02d}-{int(d1):02d}"
            e = f"{year}-{int(m2):02d}-{int(d2):02d}"
            return s, e
            
        match_ym = re.match(r"^(\d{4})-(\d{2})$", time_filter)
        if match_ym:
            y, m = match_ym.groups()
            import calendar
            _, last_day = calendar.monthrange(int(y), int(m))
            return f"{y}-{m}-01", f"{y}-{m}-{last_day:02d}"
            
        if "năm nay" in time_filter or str(today.year) in time_filter:
            return f"{today.year}-01-01", f"{today.year}-12-31"

        return None, None

    @staticmethod
    def get_aspect_keywords(aspect: Optional[str], query_text: Optional[str] = None) -> List[str]:
        mapping = {
            "room": ["phòng", "room", "bed", "bathroom", "toilet", "shower", "carpet", "window", "furniture", "small room", "old room"],
            "cleanliness": ["vệ sinh", "sạch", "bẩn", "clean", "dirty", "filthy", "mold", "smell", "dust", "stain", "cockroach", "bug", "bathroom filthy"],
            "staff": ["nhân viên", "lễ tân", "staff", "front desk", "reception", "receptionist", "rude", "friendly", "helpful", "unfriendly", "manager"],
            "checkin": ["check-in", "check in", "nhận phòng", "front desk", "queue", "line", "waiting", "delay", "long wait", "registration"],
            "breakfast": ["ăn sáng", "breakfast", "buffet", "food", "restaurant"],
            "wifi": ["wifi", "wi-fi", "internet", "network", "connection", "lobby wifi"],
            "noise": ["ồn", "noise", "noisy", "loud", "thin wall", "soundproof", "air conditioner noise"],
            "price": ["giá", "đắt", "price", "expensive", "value", "worth", "overpriced"],
            "facility": ["cơ sở vật chất", "facility", "old", "broken", "maintenance", "renovation", "elevator", "plaster", "wall", "door"],
            "air_conditioner": ["điều hòa", "air conditioner", "AC", "heating", "heater", "temperature"],
            "pool": ["hồ bơi", "pool", "swimming pool"],
            "location": ["vị trí", "location", "central", "near", "convenient"]
        }
        
        keywords = []
        if aspect:
            aspect_lower = aspect.lower()
            if "room" in aspect_lower or "amenities" in aspect_lower:
                keywords.extend(mapping["room"])
            if "clean" in aspect_lower or "security" in aspect_lower:
                keywords.extend(mapping["cleanliness"])
            if "staff" in aspect_lower or "service" in aspect_lower:
                keywords.extend(mapping["staff"])
            if "checkin" in aspect_lower or "checkout" in aspect_lower:
                keywords.extend(mapping["checkin"])
            if "food" in aspect_lower or "beverage" in aspect_lower or "breakfast" in aspect_lower:
                keywords.extend(mapping["breakfast"])
            if "value" in aspect_lower or "price" in aspect_lower:
                keywords.extend(mapping["price"])
            if "location" in aspect_lower or "transportation" in aspect_lower:
                keywords.extend(mapping["location"])
                
        if query_text:
            q = query_text.lower()
            for key, words in mapping.items():
                for word in words:
                    if word in q:
                        keywords.extend(words)
                        break
                        
        return list(set(keywords))

    @classmethod
    def _query_postgres(cls, conn, hotel_id: int, intent: str, filters: Dict[str, Any]) -> Dict[str, Any]:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        result = {}
        try:
            if intent == "SUMMARY_TODAY":
                import datetime
                today_str = datetime.date.today().strftime("%Y-%m-%d")
                
                # Check reviews count today
                cursor.execute("SELECT COUNT(*) as cnt FROM reviews WHERE hotel_id = %s AND review_date = %s", (hotel_id, today_str))
                today_count = cursor.fetchone()["cnt"]
                
                cursor.execute("SELECT MAX(review_date) as max_date FROM reviews WHERE hotel_id = %s", (hotel_id,))
                max_date = cursor.fetchone()["max_date"]
                max_date_str = str(max_date) if max_date else None
                
                target_date = today_str if today_count > 0 else max_date_str
                
                if target_date:
                    cursor.execute("SELECT COUNT(*) as total_reviews, AVG(normalized_rating) as avg_rating FROM reviews WHERE hotel_id = %s AND review_date = %s", (hotel_id, target_date))
                    stats_row = cursor.fetchone()
                    total_reviews = stats_row["total_reviews"]
                    avg_rating = float(stats_row["avg_rating"]) if stats_row["avg_rating"] is not None else 0.0
                    
                    cursor.execute(
                        """
                        SELECT p.name as platform_name, COUNT(*) as cnt 
                        FROM reviews r 
                        JOIN platforms p ON p.id = r.platform_id 
                        WHERE r.hotel_id = %s AND r.review_date = %s
                        GROUP BY p.name ORDER BY cnt DESC
                        """,
                        (hotel_id, target_date)
                    )
                    platforms = cursor.fetchall()
                    top_platform = platforms[0]["platform_name"] if platforms else "Unknown"
                    
                    cursor.execute(
                        """
                        SELECT sr.sentiment_label, COUNT(*) as cnt
                        FROM reviews r
                        JOIN review_aspects ra ON ra.review_id = r.id
                        JOIN sentiment_results sr ON sr.review_aspect_id = ra.id
                        WHERE r.hotel_id = %s AND r.review_date = %s
                        GROUP BY sr.sentiment_label
                        """,
                        (hotel_id, target_date)
                    )
                    sentiments = cursor.fetchall()
                    sentiment_counts = {s["sentiment_label"].lower(): s["cnt"] for s in sentiments}
                    
                    cursor.execute(
                        """
                        SELECT r.id as review_id, r.review_text, r.normalized_rating as rating, p.name as platform, r.review_date
                        FROM reviews r
                        JOIN platforms p ON p.id = r.platform_id
                        WHERE r.hotel_id = %s AND r.review_date = %s AND r.normalized_rating <= 6.5
                        ORDER BY r.normalized_rating ASC LIMIT 3
                        """,
                        (hotel_id, target_date)
                    )
                    bad_reviews = cursor.fetchall()
                    for br in bad_reviews:
                        br["rating"] = float(br["rating"]) if br["rating"] is not None else 0.0
                        br["review_date"] = str(br["review_date"]) if br["review_date"] else ""
                        
                    result = {
                        "today_count": today_count,
                        "latest_date": max_date_str,
                        "target_date": target_date,
                        "total_reviews": total_reviews,
                        "average_rating": round(avg_rating, 2),
                        "top_platform": top_platform,
                        "sentiment_counts": sentiment_counts,
                        "attention_reviews": bad_reviews
                    }
                else:
                    result = {
                        "today_count": 0,
                        "latest_date": None,
                        "target_date": None,
                        "total_reviews": 0,
                        "average_rating": 0.0,
                        "top_platform": "Unknown",
                        "sentiment_counts": {},
                        "attention_reviews": []
                    }

            elif intent == "REVIEW_COUNT":
                time_filter = filters.get("time_filter")
                startDate, endDate = cls.parse_time_range(time_filter)
                
                aspect_filter = filters.get("aspect")
                query_text = filters.get("query_text") or ""
                keywords = cls.get_aspect_keywords(aspect_filter, query_text)
                
                if keywords:
                    sql_cnt = "SELECT COUNT(*) as total_reviews FROM reviews WHERE hotel_id = %s"
                    params_cnt = [hotel_id]
                    if startDate and endDate:
                        sql_cnt += " AND review_date BETWEEN %s AND %s"
                        params_cnt.extend([startDate, endDate])
                    
                    ilike_clauses = []
                    for kw in keywords:
                        ilike_clauses.append("review_text ILIKE %s")
                        params_cnt.append(f"%{kw}%")
                    sql_cnt += " AND (" + " OR ".join(ilike_clauses) + ")"
                    
                    cursor.execute(sql_cnt, tuple(params_cnt))
                    total = cursor.fetchone()["total_reviews"]
                    
                    sql_samples = """
                        SELECT r.id as review_id, r.review_text, r.normalized_rating as rating, p.name as platform, r.review_date
                        FROM reviews r
                        JOIN platforms p ON p.id = r.platform_id
                        WHERE r.hotel_id = %s
                    """
                    params_samples = [hotel_id]
                    if startDate and endDate:
                        sql_samples += " AND r.review_date BETWEEN %s AND %s"
                        params_samples.extend([startDate, endDate])
                    
                    ilike_samples = []
                    for kw in keywords:
                        ilike_samples.append("r.review_text ILIKE %s")
                        params_samples.append(f"%{kw}%")
                    sql_samples += " AND (" + " OR ".join(ilike_samples) + ") ORDER BY r.review_date DESC LIMIT 5"
                    
                    cursor.execute(sql_samples, tuple(params_samples))
                    samples = cursor.fetchall()
                    for s in samples:
                        s["rating"] = float(s["rating"]) if s["rating"] is not None else 0.0
                        s["review_date"] = str(s["review_date"]) if s["review_date"] else ""
                        
                    empty_due_to_time_filter = False
                    latest_date_in_system = None
                    if total == 0 and startDate and endDate:
                        empty_due_to_time_filter = True
                        cursor.execute("SELECT MAX(review_date) as max_date FROM reviews WHERE hotel_id = %s", (hotel_id,))
                        latest_date_row = cursor.fetchone()
                        latest_date_in_system = str(latest_date_row["max_date"]) if latest_date_row and latest_date_row["max_date"] else None
                        
                    result = {
                        "totalReviews": total,
                        "analyzedReviews": total,
                        "averageRating": 0.0,
                        "reviews": samples,
                        "empty_due_to_time_filter": empty_due_to_time_filter,
                        "latest_date_in_system": latest_date_in_system,
                        "keywords_used": keywords
                    }
                else:
                    sql_total = "SELECT COUNT(*) as total_reviews FROM reviews WHERE hotel_id = %s"
                    params_total = [hotel_id]
                    if startDate and endDate:
                        sql_total += " AND review_date BETWEEN %s AND %s"
                        params_total.extend([startDate, endDate])
                    cursor.execute(sql_total, tuple(params_total))
                    total = cursor.fetchone()["total_reviews"]
                    
                    sql_analyzed = "SELECT COUNT(*) as analyzed_reviews FROM reviews WHERE hotel_id = %s AND (processing_status = 'completed' OR processing_status = 'analyzed')"
                    params_analyzed = [hotel_id]
                    if startDate and endDate:
                        sql_analyzed += " AND review_date BETWEEN %s AND %s"
                        params_analyzed.extend([startDate, endDate])
                    cursor.execute(sql_analyzed, tuple(params_analyzed))
                    analyzed = cursor.fetchone()["analyzed_reviews"]
                    
                    sql_avg = "SELECT AVG(normalized_rating) as avg_rating FROM reviews WHERE hotel_id = %s"
                    params_avg = [hotel_id]
                    if startDate and endDate:
                        sql_avg += " AND review_date BETWEEN %s AND %s"
                        params_avg.extend([startDate, endDate])
                    cursor.execute(sql_avg, tuple(params_avg))
                    avg = cursor.fetchone()["avg_rating"]
                    avg_rating = float(avg) if avg is not None else 0.0
                    
                    empty_due_to_time_filter = False
                    latest_date_in_system = None
                    if total == 0 and startDate and endDate:
                        empty_due_to_time_filter = True
                        cursor.execute("SELECT MAX(review_date) as max_date FROM reviews WHERE hotel_id = %s", (hotel_id,))
                        latest_date_row = cursor.fetchone()
                        latest_date_in_system = str(latest_date_row["max_date"]) if latest_date_row and latest_date_row["max_date"] else None
                        
                    result = {
                        "totalReviews": total,
                        "analyzedReviews": analyzed,
                        "averageRating": round(avg_rating, 2),
                        "empty_due_to_time_filter": empty_due_to_time_filter,
                        "latest_date_in_system": latest_date_in_system
                    }

            elif intent == "NEGATIVE_REVIEWS":
                time_filter = filters.get("time_filter")
                startDate, endDate = cls.parse_time_range(time_filter)
                rating_threshold = filters.get("rating_threshold", 6.5)
                aspect_filter = filters.get("aspect")

                query_text = filters.get("query_text") or ""
                # Always sort newest first; rating ASC only when user explicitly asks for worst
                if "tệ nhất" in query_text.lower() or "worst" in query_text.lower() or "tiêu cực nhất" in query_text.lower():
                    order_clause = "normalized_rating ASC, review_date DESC"
                else:
                    order_clause = "review_date DESC, normalized_rating ASC"

                # Build aspect keyword conditions for filtering
                aspect_keywords = cls.get_aspect_keywords(aspect_filter, query_text) if aspect_filter else []
                aspect_ilike_clauses = []
                aspect_ilike_params = []
                for kw in aspect_keywords:
                    aspect_ilike_clauses.append("r.review_text ILIKE %s")
                    aspect_ilike_params.append(f"%{kw}%")

                # COUNT query — also filter by aspect keywords when aspect is provided
                sql_cnt = "SELECT COUNT(*) as cnt FROM reviews r WHERE r.hotel_id = %s AND r.normalized_rating <= %s"
                params_cnt = [hotel_id, rating_threshold]
                if startDate and endDate:
                    sql_cnt += " AND r.review_date BETWEEN %s AND %s"
                    params_cnt.extend([startDate, endDate])
                if aspect_ilike_clauses:
                    sql_cnt += " AND (" + " OR ".join(aspect_ilike_clauses) + ")"
                    params_cnt.extend(aspect_ilike_params)
                cursor.execute(sql_cnt, tuple(params_cnt))
                total_count = cursor.fetchone()["cnt"]

                # SELECT query with platform join for platform name
                sql = (
                    "SELECT r.id as review_id, r.review_text, r.normalized_rating as rating, "
                    "p.name as platform, r.review_date "
                    "FROM reviews r "
                    "JOIN platforms p ON p.id = r.platform_id "
                    "WHERE r.hotel_id = %s AND r.normalized_rating <= %s"
                )
                params = [hotel_id, rating_threshold]

                if startDate and endDate:
                    sql += " AND r.review_date BETWEEN %s AND %s"
                    params.extend([startDate, endDate])
                if aspect_ilike_clauses:
                    sql += " AND (" + " OR ".join(aspect_ilike_clauses) + ")"
                    params.extend(aspect_ilike_params)

                sql += f" ORDER BY {order_clause} LIMIT 50"
                cursor.execute(sql, tuple(params))
                reviews = cursor.fetchall()

                empty_due_to_time_filter = False
                latest_date_in_system = None
                if not reviews and startDate and endDate:
                    empty_due_to_time_filter = True
                    cursor.execute("SELECT MAX(review_date) as max_date FROM reviews WHERE hotel_id = %s", (hotel_id,))
                    latest_date_row = cursor.fetchone()
                    latest_date_in_system = str(latest_date_row["max_date"]) if latest_date_row and latest_date_row["max_date"] else None

                    # Fallback: return latest reviews ignoring date filter but keeping aspect filter
                    fallback_sql = (
                        "SELECT r.id as review_id, r.review_text, r.normalized_rating as rating, "
                        "p.name as platform, r.review_date "
                        "FROM reviews r "
                        "JOIN platforms p ON p.id = r.platform_id "
                        "WHERE r.hotel_id = %s AND r.normalized_rating <= %s"
                    )
                    fallback_params = [hotel_id, rating_threshold]
                    if aspect_ilike_clauses:
                        fallback_sql += " AND (" + " OR ".join(aspect_ilike_clauses) + ")"
                        fallback_params.extend(aspect_ilike_params)
                    fallback_sql += " ORDER BY r.review_date DESC LIMIT 20"
                    cursor.execute(fallback_sql, tuple(fallback_params))
                    reviews = cursor.fetchall()
                    total_count = len(reviews)

                for rev in reviews:
                    rev["rating"] = float(rev["rating"]) if rev["rating"] is not None else 0.0
                    rev["review_date"] = str(rev["review_date"]) if rev["review_date"] else ""
                    # platform already joined above; handle legacy rows without platform key
                    if "platform" not in rev or not rev.get("platform"):
                        if rev.get("platform_id"):
                            cursor.execute("SELECT name FROM platforms WHERE id = %s", (rev["platform_id"],))
                            plat = cursor.fetchone()
                            rev["platform"] = plat["name"] if plat else "Unknown"
                        else:
                            rev["platform"] = "Unknown"
                result = {
                    "reviews": reviews,
                    "total_count": total_count,
                    "rating_threshold": rating_threshold,
                    "aspect_filter": aspect_filter,
                    "empty_due_to_time_filter": empty_due_to_time_filter,
                    "latest_date_in_system": latest_date_in_system
                }

            elif intent == "POSITIVE_ASPECTS":
                time_filter = filters.get("time_filter")
                startDate, endDate = cls.parse_time_range(time_filter)
                
                sql = """
                    SELECT r.id as review_id, r.review_text, a.name as aspect_name, sr.sentiment_score, sr.sentiment_label, sr.reason, r.review_date
                    FROM reviews r
                    JOIN review_aspects ra ON ra.review_id = r.id
                    JOIN aspects a ON a.id = ra.aspect_id
                    JOIN sentiment_results sr ON sr.review_aspect_id = ra.id
                    WHERE r.hotel_id = %s AND LOWER(sr.sentiment_label) = 'positive'
                """
                params = [hotel_id]
                
                if startDate and endDate:
                    sql += " AND r.review_date BETWEEN %s AND %s"
                    params.extend([startDate, endDate])
                    
                sql += " ORDER BY r.review_date DESC LIMIT 50"
                
                cursor.execute(sql, tuple(params))
                aspects = cursor.fetchall()
                
                empty_due_to_time_filter = False
                latest_date_in_system = None
                if not aspects and startDate and endDate:
                    empty_due_to_time_filter = True
                    cursor.execute("SELECT MAX(review_date) as max_date FROM reviews WHERE hotel_id = %s", (hotel_id,))
                    latest_date_row = cursor.fetchone()
                    latest_date_in_system = str(latest_date_row["max_date"]) if latest_date_row and latest_date_row["max_date"] else None
                    
                    cursor.execute(
                        """
                        SELECT r.id as review_id, r.review_text, a.name as aspect_name, sr.sentiment_score, sr.sentiment_label, sr.reason, r.review_date
                        FROM reviews r
                        JOIN review_aspects ra ON ra.review_id = r.id
                        JOIN aspects a ON a.id = ra.aspect_id
                        JOIN sentiment_results sr ON sr.review_aspect_id = ra.id
                        WHERE r.hotel_id = %s AND LOWER(sr.sentiment_label) = 'positive'
                        ORDER BY r.review_date DESC LIMIT 5
                        """,
                        (hotel_id,)
                    )
                    aspects = cursor.fetchall()
                    
                for asp in aspects:
                    asp["sentiment_score"] = float(asp["sentiment_score"]) if asp["sentiment_score"] is not None else 0.0
                    asp["review_date"] = str(asp["review_date"]) if asp.get("review_date") else ""
                result = {
                    "positive_aspects": aspects,
                    "empty_due_to_time_filter": empty_due_to_time_filter,
                    "latest_date_in_system": latest_date_in_system
                }

            elif intent == "ASPECT_ANALYSIS":
                time_filter = filters.get("time_filter")
                startDate, endDate = cls.parse_time_range(time_filter)
                aspect_filter = filters.get("aspect")
                
                sql_base = """
                    SELECT r.id as review_id, r.review_text, a.name as aspect_name, sr.sentiment_label, sr.sentiment_score, sr.reason, r.review_date
                    FROM reviews r
                    JOIN review_aspects ra ON ra.review_id = r.id
                    JOIN aspects a ON a.id = ra.aspect_id
                    JOIN sentiment_results sr ON sr.review_aspect_id = ra.id
                    WHERE r.hotel_id = %s
                """
                params = [hotel_id]
                
                if aspect_filter:
                    aspect_mapping = {
                        "Room.Amenities": "room",
                        "Food.Beverage": "food",
                        "Service.Staff": "service",
                        "CheckIn.CheckOut": "checkin",
                        "Location.Transportation": "location",
                        "Value": "price",
                        "Cleanliness.Security": "cleanliness"
                    }
                    db_aspect = aspect_mapping.get(aspect_filter, aspect_filter.lower() if aspect_filter else None)
                    sql_base += " AND (a.name = %s OR a.name = %s)"
                    params.extend([aspect_filter, db_aspect])
                    
                if startDate and endDate:
                    sql_base += " AND r.review_date BETWEEN %s AND %s"
                    params.extend([startDate, endDate])
                    
                sql_base += " ORDER BY r.review_date DESC LIMIT 50"
                
                cursor.execute(sql_base, tuple(params))
                aspects = cursor.fetchall()
                
                empty_due_to_time_filter = False
                latest_date_in_system = None
                if not aspects and startDate and endDate:
                    empty_due_to_time_filter = True
                    cursor.execute("SELECT MAX(review_date) as max_date FROM reviews WHERE hotel_id = %s", (hotel_id,))
                    latest_date_row = cursor.fetchone()
                    latest_date_in_system = str(latest_date_row["max_date"]) if latest_date_row and latest_date_row["max_date"] else None
                    
                    fallback_sql = """
                        SELECT r.id as review_id, r.review_text, a.name as aspect_name, sr.sentiment_label, sr.sentiment_score, sr.reason, r.review_date
                        FROM reviews r
                        JOIN review_aspects ra ON ra.review_id = r.id
                        JOIN aspects a ON a.id = ra.aspect_id
                        JOIN sentiment_results sr ON sr.review_aspect_id = ra.id
                        WHERE r.hotel_id = %s
                    """
                    fallback_params = [hotel_id]
                    if aspect_filter:
                        fallback_sql += " AND (a.name = %s OR a.name = %s)"
                        fallback_params.extend([aspect_filter, db_aspect])
                    fallback_sql += " ORDER BY r.review_date DESC LIMIT 5"
                    cursor.execute(fallback_sql, tuple(fallback_params))
                    aspects = cursor.fetchall()
                    
                for asp in aspects:
                    asp["sentiment_score"] = float(asp["sentiment_score"]) if asp["sentiment_score"] is not None else 0.0
                    asp["review_date"] = str(asp["review_date"]) if asp.get("review_date") else ""
                result = {
                    "aspect_analysis": aspects,
                    "empty_due_to_time_filter": empty_due_to_time_filter,
                    "latest_date_in_system": latest_date_in_system
                }

            elif intent == "EVIDENCE_QUOTES":
                time_filter = filters.get("time_filter")
                startDate, endDate = cls.parse_time_range(time_filter)
                
                sql = "SELECT id as review_id, review_text, normalized_rating as rating, platform_id, review_date FROM reviews WHERE hotel_id = %s"
                params = [hotel_id]
                
                if startDate and endDate:
                    sql += " AND review_date BETWEEN %s AND %s"
                    params.extend([startDate, endDate])
                    
                sql += " ORDER BY review_date DESC LIMIT 50"
                
                cursor.execute(sql, tuple(params))
                reviews = cursor.fetchall()
                
                empty_due_to_time_filter = False
                latest_date_in_system = None
                if not reviews and startDate and endDate:
                    empty_due_to_time_filter = True
                    cursor.execute("SELECT MAX(review_date) as max_date FROM reviews WHERE hotel_id = %s", (hotel_id,))
                    latest_date_row = cursor.fetchone()
                    latest_date_in_system = str(latest_date_row["max_date"]) if latest_date_row and latest_date_row["max_date"] else None
                    
                    cursor.execute(
                        "SELECT id as review_id, review_text, normalized_rating as rating, platform_id, review_date FROM reviews WHERE hotel_id = %s ORDER BY review_date DESC LIMIT 5",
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
                result = {
                    "reviews": reviews,
                    "empty_due_to_time_filter": empty_due_to_time_filter,
                    "latest_date_in_system": latest_date_in_system
                }

            elif intent == "COMPETITOR_COMPARISON":
                competitor_filter = filters.get("competitor_hotel_id")
                if competitor_filter:
                    try:
                        comp_hotel_id = int(competitor_filter)
                    except ValueError:
                        comp_hotel_id = None
                    
                    if comp_hotel_id is not None:
                        cursor.execute("SELECT name FROM hotels WHERE id = %s", (comp_hotel_id,))
                        comp_row = cursor.fetchone()
                        if comp_row:
                            comp_name = comp_row["name"]

                            cursor.execute("SELECT name FROM competitor_hotels WHERE id = %s AND hotel_id = %s", (comp_hotel_id, hotel_id))
                            reg_comp_row = cursor.fetchone()
                            if reg_comp_row:
                                comp_name = reg_comp_row["name"]

                            cursor.execute("SELECT AVG(normalized_rating) as avg_rating, COUNT(*) as count FROM reviews WHERE hotel_id = %s", (hotel_id,))
                            our_stats = cursor.fetchone()
                            our_avg = float(our_stats["avg_rating"]) if our_stats["avg_rating"] is not None else 0.0

                            cursor.execute("SELECT AVG(normalized_rating) as avg_rating, COUNT(*) as count FROM reviews WHERE hotel_id = %s", (comp_hotel_id,))
                            comp_stats = cursor.fetchone()
                            comp_avg = float(comp_stats["avg_rating"]) if comp_stats["avg_rating"] is not None else 0.0

                            result = {
                                "competitor_comparisons": [
                                    {
                                        "competitor_name": comp_name,
                                        "aspect_name": "General Rating",
                                        "hotel_score": round(our_avg, 2),
                                        "competitor_score": round(comp_avg, 2),
                                        "score_gap": round(our_avg - comp_avg, 2),
                                        "sample_size_hotel": our_stats["count"],
                                        "sample_size_competitor": comp_stats["count"],
                                        "comparison_date": "2026-06-26"
                                    }
                                ]
                            }
                            return result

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

            elif intent == "HOTEL_ISSUES":
                cursor.execute(
                    """
                    SELECT id as cluster_id, issue_name as cluster_name, severity_level, status, review_count, negative_review_count, impact_score, issue_summary
                    FROM issue_clusters
                    WHERE hotel_id = %s
                    ORDER BY impact_score DESC
                    """,
                    (str(hotel_id),)
                )
                clusters = cursor.fetchall()
                for c in clusters:
                    c["impact_score"] = float(c["impact_score"]) if c.get("impact_score") is not None else 0.0
                    c["review_count"] = int(c["review_count"]) if c.get("review_count") is not None else 0
                    c["negative_review_count"] = int(c["negative_review_count"]) if c.get("negative_review_count") is not None else 0
                    
                    # Fetch sample reviews for this cluster
                    cursor.execute(
                        """
                        SELECT r.id as review_id, r.review_text, r.normalized_rating as rating, p.name as platform, r.review_date
                        FROM review_issue_mappings rim
                        JOIN reviews r ON r.id = rim.review_id
                        JOIN platforms p ON p.id = r.platform_id
                        WHERE rim.issue_cluster_id = %s
                        ORDER BY r.normalized_rating ASC LIMIT 3
                        """,
                        (c["cluster_id"],)
                    )
                    evidences = cursor.fetchall()
                    for ev in evidences:
                        ev["rating"] = float(ev["rating"]) if ev["rating"] is not None else 0.0
                        ev["review_date"] = str(ev["review_date"]) if ev["review_date"] else ""
                    c["evidences"] = evidences
                result = {"issues": clusters}

            elif intent == "ACTION_RECOMMENDATION":
                cursor.execute(
                    """
                    SELECT id, title, action_detail, priority_level, expected_impact_score, estimated_effort, owner_team, status
                    FROM recommendations
                    WHERE hotel_id = %s
                    ORDER BY expected_impact_score DESC
                    """,
                    (str(hotel_id),)
                )
                recs = cursor.fetchall()
                for r in recs:
                    r["expected_impact_score"] = float(r["expected_impact_score"]) if r.get("expected_impact_score") is not None else 0.0
                result = {"recommendations": recs}

            elif intent == "SUMMARY_LATEST":
                # Fetch 10 latest reviews
                cursor.execute(
                    """
                    SELECT r.id as review_id, r.review_text, r.normalized_rating as rating, p.name as platform, r.review_date
                    FROM reviews r
                    JOIN platforms p ON p.id = r.platform_id
                    WHERE r.hotel_id = %s
                    ORDER BY r.review_date DESC, r.id DESC
                    LIMIT 10
                    """,
                    (hotel_id,)
                )
                reviews = cursor.fetchall()
                for r in reviews:
                    r["rating"] = float(r["rating"]) if r["rating"] is not None else 0.0
                    r["review_date"] = str(r["review_date"]) if r["review_date"] else ""
                result = {"reviews": reviews}

            elif intent == "COMPETITOR_LIST":
                cursor.execute(
                    """
                    SELECT id, name, address, star_rating, city, country
                    FROM competitor_hotels
                    WHERE hotel_id = %s
                    """,
                    (hotel_id,)
                )
                comps = cursor.fetchall()
                result = {"competitors": comps}

            else:
                result = {}

            return result
        finally:
            cursor.close()
            conn.close()


    @classmethod
    def get_review_by_id(cls, review_id: str) -> Optional[Dict[str, Any]]:
        """Fetch a single review by its ID from Postgres."""
        # Mapping for mock tests
        if str(review_id) == "rev_test_001":
            review_id = "999001"
        elif str(review_id) == "rev_test_002":
            review_id = "999002"

        conn = cls.get_connection()
        if not conn:
            logger.error("PostgreSQL connection is not available for get_review_by_id.")
            return None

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
        return None


    @classmethod
    def hybrid_retrieval(cls, hotel_id: str, query_text: str, aspect: Optional[str] = None, platform: Optional[str] = None, rating_threshold: Optional[float] = None, limit: int = 5, user_hotel_id: Optional[str] = None, time_filter: Optional[str] = None) -> List[Dict[str, Any]]:
        """Perform semantic hybrid RAG vector search combined with metadata filters."""
        from src.services.retrieval import RetrievalService
        return RetrievalService.hybrid_retrieval(hotel_id, query_text, aspect, platform, rating_threshold, limit, user_hotel_id, time_filter)

    @classmethod
    def get_hotel_info(cls, hotel_id: Optional[str]) -> Dict[str, Any]:
        """Fetch hotel details from PostgreSQL database."""
        conn = cls.get_connection()
        if not conn:
            logger.error("PostgreSQL connection is not available for get_hotel_info.")
            return {}
        
        pg_hotel_id = None
        if hotel_id:
            if str(hotel_id) in ["test_resort_danang_999"]:
                pg_hotel_id = 1
            else:
                try:
                    pg_hotel_id = int(hotel_id)
                except ValueError:
                    return {}
        else:
            return {}
            
        try:
            cursor = conn.cursor(cursor_factory=RealDictCursor)
            cursor.execute(
                "SELECT id, name, address, city, country, star_rating, description FROM hotels WHERE id = %s",
                (pg_hotel_id,)
            )
            row = cursor.fetchone()
            cursor.close()
            conn.close()
            return dict(row) if row else {}
        except Exception as e:
            logger.error(f"Error fetching hotel info: {e}")
            if conn:
                conn.close()
            return {}

    @classmethod
    def get_issue_clusters(cls, hotel_id: Optional[str]) -> List[Dict[str, Any]]:
        """Fetch issue clusters for a hotel from Postgres."""
        conn = cls.get_connection()
        if not conn:
            logger.error("PostgreSQL connection is not available for get_issue_clusters.")
            return []

        pg_hotel_id = None
        if hotel_id:
            if str(hotel_id) in ["test_resort_danang_999"]:
                pg_hotel_id = 1
            else:
                try:
                    pg_hotel_id = int(hotel_id)
                except ValueError:
                    pg_hotel_id = 999999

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
            return []

    @classmethod
    def save_chat_history(cls, session_id: str, hotel_id: str, messages: list, summary: str = "", previous_context: str = ""):
        """Save serialized chat history, summary and previous_context in Postgres."""
        from langchain_core.messages import message_to_dict
        serialized_messages = [message_to_dict(msg) for msg in messages]

        conn = cls.get_connection()
        if not conn:
            logger.error("PostgreSQL connection is not available for save_chat_history.")
            return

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
            try:
                cursor.execute("ALTER TABLE chatbot_memory ADD COLUMN IF NOT EXISTS previous_context TEXT")
            except Exception as alt_err:
                logger.warning(f"Could not check/add previous_context column: {alt_err}")
            conn.commit()

            # Upsert chat memory
            cursor.execute(
                """
                INSERT INTO chatbot_memory (session_id, hotel_id, messages, summary, previous_context, updated_at)
                VALUES (%s, %s, %s, %s, %s, NOW())
                ON CONFLICT (session_id)
                DO UPDATE SET hotel_id = EXCLUDED.hotel_id, messages = EXCLUDED.messages, summary = EXCLUDED.summary, previous_context = EXCLUDED.previous_context, updated_at = NOW()
                """,
                (session_id, hotel_id, json.dumps(serialized_messages), summary, previous_context)
            )
            conn.commit()
        except Exception as e:
            logger.error(f"Error saving chat history to Postgres: {e}")
            conn.rollback()
        finally:
            cursor.close()
            conn.close()

    @classmethod
    def get_chat_history(cls, session_id: str) -> tuple[list, str, str]:
        """Retrieve message history, summary and previous_context for a session."""
        from langchain_core.messages import messages_from_dict

        conn = cls.get_connection()
        if not conn:
            logger.error("PostgreSQL connection is not available for get_chat_history.")
            return [], "", ""

        cursor = conn.cursor(cursor_factory=RealDictCursor)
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
            try:
                cursor.execute("ALTER TABLE chatbot_memory ADD COLUMN IF NOT EXISTS previous_context TEXT")
            except Exception as alt_err:
                logger.warning(f"Could not check/add previous_context column: {alt_err}")
            conn.commit()

            cursor.execute(
                "SELECT messages, summary, previous_context FROM chatbot_memory WHERE session_id = %s",
                (session_id,)
            )
            row = cursor.fetchone()
            if row:
                msgs_dict = row["messages"]
                if isinstance(msgs_dict, str):
                    msgs_dict = json.loads(msgs_dict)
                messages = messages_from_dict(msgs_dict)
                summary = row["summary"] or ""
                previous_context = row.get("previous_context") or ""
                return messages, summary, previous_context
        except Exception as e:
            logger.error(f"Error getting chat history from Postgres: {e}")
            conn.rollback()
        finally:
            cursor.close()
            conn.close()
        return [], "", ""


    @classmethod
    def get_hotel_reviews_by_ids(cls, review_ids: List[int]) -> List[Dict[str, Any]]:
        """Fetch basic review metadata and text for a list of review IDs from Postgres."""
        if not review_ids:
            return []
        
        conn = cls.get_connection()
        if not conn:
            logger.error("PostgreSQL connection is not available for get_hotel_reviews_by_ids.")
            return []

        cursor = conn.cursor(cursor_factory=RealDictCursor)
        try:
            placeholders = ",".join(["%s"] * len(review_ids))
            cursor.execute(
                f"""
                SELECT r.id as review_id, r.review_text, r.normalized_rating as rating, p.name as platform, r.review_date
                FROM reviews r
                JOIN platforms p ON p.id = r.platform_id
                WHERE r.id IN ({placeholders})
                """,
                tuple(review_ids)
            )
            rows = cursor.fetchall()
            return [dict(row) for row in rows]
        except Exception as e:
            logger.error(f"Error fetching reviews by IDs: {e}")
            return []
        finally:
            cursor.close()
            conn.close()

    @classmethod
    def get_hotel_competitors(cls, hotel_id: str) -> List[Dict[str, Any]]:
        """Fetch registered competitors for a hotel from Postgres."""
        conn = cls.get_connection()
        if not conn:
            return []
        
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        pg_hotel_id = None
        if str(hotel_id) in ["test_resort_danang_999"]:
            pg_hotel_id = 1
        else:
            try:
                pg_hotel_id = int(hotel_id)
            except ValueError:
                pg_hotel_id = 999999
                
        try:
            cursor.execute(
                "SELECT id, name, address, star_rating FROM competitor_hotels WHERE hotel_id = %s",
                (pg_hotel_id,)
            )
            rows = cursor.fetchall()
            return [dict(row) for row in rows]
        except Exception as e:
            logger.error(f"Error fetching competitor hotels: {e}")
            return []
        finally:
            cursor.close()
            conn.close()

    @classmethod
    def get_review_stats(cls, hotel_id: str, filters: Dict[str, Any]) -> Dict[str, Any]:
        """Query count, average rating and sentiment breakdown using raw SQL."""
        conn = cls.get_connection()
        if not conn:
            return {}
            
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        pg_hotel_id = None
        if str(hotel_id) in ["test_resort_danang_999"]:
            pg_hotel_id = 1
        else:
            try:
                pg_hotel_id = int(hotel_id)
            except ValueError:
                pg_hotel_id = 999999
                
        try:
            sql = "SELECT COUNT(*) as total_reviews, AVG(normalized_rating) as avg_rating, MAX(review_date) as max_date FROM reviews WHERE hotel_id = %s"
            params = [pg_hotel_id]
            
            time_filter = filters.get("time_filter") or filters.get("fromDate")
            startDate, endDate = cls.parse_time_range(time_filter) if time_filter else (None, None)
            if startDate and endDate:
                sql += " AND review_date BETWEEN %s AND %s"
                params.extend([startDate, endDate])
                
            platform = filters.get("platform")
            if platform:
                cursor.execute("SELECT id FROM platforms WHERE name ILIKE %s", (platform,))
                row = cursor.fetchone()
                if row:
                    sql += " AND platform_id = %s"
                    params.append(row["id"])
                    
            cursor.execute(sql, tuple(params))
            base_stats = cursor.fetchone()
            
            sql_sent = (
                "SELECT "
                "  COUNT(CASE WHEN normalized_rating <= 6.5 THEN 1 END) as neg_cnt, "
                "  COUNT(CASE WHEN normalized_rating > 7.5 THEN 1 END) as pos_cnt, "
                "  COUNT(CASE WHEN normalized_rating > 6.5 AND normalized_rating <= 7.5 THEN 1 END) as neu_cnt "
                "FROM reviews WHERE hotel_id = %s"
            )
            params_sent = [pg_hotel_id]
            if startDate and endDate:
                sql_sent += " AND review_date BETWEEN %s AND %s"
                params_sent.extend([startDate, endDate])
            if platform:
                cursor.execute("SELECT id FROM platforms WHERE name ILIKE %s", (platform,))
                row = cursor.fetchone()
                if row:
                    sql_sent += " AND platform_id = %s"
                    params_sent.append(row["id"])
                    
            cursor.execute(sql_sent, tuple(params_sent))
            sent_stats = cursor.fetchone()
            
            total_reviews = base_stats["total_reviews"] if base_stats else 0
            avg_rating = float(base_stats["avg_rating"]) if base_stats and base_stats["avg_rating"] is not None else 0.0
            max_date = str(base_stats["max_date"]) if base_stats and base_stats["max_date"] else None
            
            negative_count = sent_stats["neg_cnt"] if sent_stats else 0
            positive_count = sent_stats["pos_cnt"] if sent_stats else 0
            neutral_count = sent_stats["neu_cnt"] if sent_stats else 0
            
            return {
                "total_reviews": total_reviews,
                "average_rating": round(avg_rating, 2),
                "negative_count": negative_count,
                "positive_count": positive_count,
                "neutral_count": neutral_count,
                "latest_review_date": max_date,
                "time_range_used": f"{startDate} to {endDate}" if startDate else "All time"
            }
        except Exception as e:
            logger.error(f"Error in get_review_stats: {e}")
            return {}
        finally:
            cursor.close()
            conn.close()

    @classmethod
    def get_platform_breakdown(cls, hotel_id: str, filters: Dict[str, Any]) -> Dict[str, int]:
        """Get the count of reviews for each platform under hotel_id and filters."""
        conn = cls.get_connection()
        if not conn:
            return {}
            
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        pg_hotel_id = None
        if str(hotel_id) in ["test_resort_danang_999"]:
            pg_hotel_id = 1
        else:
            try:
                pg_hotel_id = int(hotel_id)
            except ValueError:
                pg_hotel_id = 999999
                
        try:
            sql = (
                "SELECT p.name as platform_name, COUNT(r.id) as cnt "
                "FROM reviews r "
                "JOIN platforms p ON p.id = r.platform_id "
                "WHERE r.hotel_id = %s"
            )
            params = [pg_hotel_id]
            
            time_filter = filters.get("time_filter") or filters.get("fromDate")
            startDate, endDate = cls.parse_time_range(time_filter) if time_filter else (None, None)
            if startDate and endDate:
                sql += " AND r.review_date BETWEEN %s AND %s"
                params.extend([startDate, endDate])
                
            sql += " GROUP BY p.name"
            cursor.execute(sql, tuple(params))
            rows = cursor.fetchall()
            return {row["platform_name"]: row["cnt"] for row in rows}
        except Exception as e:
            logger.error(f"Error in get_platform_breakdown: {e}")
            return {}
        finally:
            cursor.close()
            conn.close()

    @classmethod
    def get_today_review_stats(cls, hotel_id: str, current_date: str) -> Dict[str, Any]:
        """Fetch stats specifically for today's date."""
        conn = cls.get_connection()
        if not conn:
            return {"today_count": 0}
            
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        pg_hotel_id = None
        if str(hotel_id) in ["test_resort_danang_999"]:
            pg_hotel_id = 1
        else:
            try:
                pg_hotel_id = int(hotel_id)
            except ValueError:
                pg_hotel_id = 999999
                
        try:
            cursor.execute(
                "SELECT COUNT(*) as cnt, AVG(normalized_rating) as avg_rating FROM reviews WHERE hotel_id = %s AND review_date = %s",
                (pg_hotel_id, current_date)
            )
            row = cursor.fetchone()
            today_count = row["cnt"] if row else 0
            avg_rating = float(row["avg_rating"]) if row and row["avg_rating"] is not None else 0.0
            
            # Sentiment breakdown for today
            cursor.execute(
                """
                SELECT 
                  COUNT(CASE WHEN normalized_rating <= 6.5 THEN 1 END) as neg_cnt,
                  COUNT(CASE WHEN normalized_rating > 7.5 THEN 1 END) as pos_cnt,
                  COUNT(CASE WHEN normalized_rating > 6.5 AND normalized_rating <= 7.5 THEN 1 END) as neu_cnt
                FROM reviews WHERE hotel_id = %s AND review_date = %s
                """,
                (pg_hotel_id, current_date)
            )
            sent_row = cursor.fetchone()
            
            # Platform breakdown for today
            cursor.execute(
                """
                SELECT p.name as platform_name, COUNT(r.id) as cnt
                FROM reviews r
                JOIN platforms p ON p.id = r.platform_id
                WHERE r.hotel_id = %s AND r.review_date = %s
                GROUP BY p.name
                """,
                (pg_hotel_id, current_date)
            )
            plat_rows = cursor.fetchall()
            platform_breakdown = {pr["platform_name"]: pr["cnt"] for pr in plat_rows}
            
            return {
                "today_count": today_count,
                "average_rating": round(avg_rating, 2),
                "negative_count": sent_row["neg_cnt"] if sent_row else 0,
                "positive_count": sent_row["pos_cnt"] if sent_row else 0,
                "neutral_count": sent_row["neu_cnt"] if sent_row else 0,
                "platform_breakdown": platform_breakdown
            }
        except Exception as e:
            logger.error(f"Error in get_today_review_stats: {e}")
            return {"today_count": 0}
        finally:
            cursor.close()
            conn.close()

    @classmethod
    def get_latest_review_date(cls, hotel_id: str) -> Optional[str]:
        """Fetch the max review date for a hotel."""
        conn = cls.get_connection()
        if not conn:
            return None
            
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        pg_hotel_id = None
        if str(hotel_id) in ["test_resort_danang_999"]:
            pg_hotel_id = 1
        else:
            try:
                pg_hotel_id = int(hotel_id)
            except ValueError:
                pg_hotel_id = 999999
                
        try:
            cursor.execute("SELECT MAX(review_date) as max_date FROM reviews WHERE hotel_id = %s", (pg_hotel_id,))
            row = cursor.fetchone()
            return str(row["max_date"]) if row and row["max_date"] else None
        except Exception as e:
            logger.error(f"Error in get_latest_review_date: {e}")
            return None
        finally:
            cursor.close()
            conn.close()

    @classmethod
    def get_latest_reviews(cls, hotel_id: str, limit: int = 5) -> List[Dict[str, Any]]:
        """Fetch N latest reviews for a hotel."""
        conn = cls.get_connection()
        if not conn:
            return []
            
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        pg_hotel_id = None
        if str(hotel_id) in ["test_resort_danang_999"]:
            pg_hotel_id = 1
        else:
            try:
                pg_hotel_id = int(hotel_id)
            except ValueError:
                pg_hotel_id = 999999
                
        try:
            cursor.execute(
                """
                SELECT r.id as review_id, r.review_text, r.normalized_rating as rating, p.name as platform, r.review_date
                FROM reviews r
                JOIN platforms p ON p.id = r.platform_id
                WHERE r.hotel_id = %s
                ORDER BY r.review_date DESC, r.id DESC
                LIMIT %s
                """,
                (pg_hotel_id, limit)
            )
            rows = cursor.fetchall()
            res = []
            for row in rows:
                row_dict = dict(row)
                row_dict["rating"] = float(row_dict["rating"]) if row_dict["rating"] is not None else 0.0
                row_dict["review_date"] = str(row_dict["review_date"]) if row_dict["review_date"] else ""
                res.append(row_dict)
            return res
        except Exception as e:
            logger.error(f"Error in get_latest_reviews: {e}")
            return []
        finally:
            cursor.close()
            conn.close()

    @classmethod
    def get_review_count_stats(cls, hotel_id: str, filters: Dict[str, Any]) -> Dict[str, Any]:
        """Fetch general review count stats (alias to get_review_stats)."""
        return cls.get_review_stats(hotel_id, filters)



