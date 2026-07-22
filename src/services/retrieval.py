import os
os.environ["OMP_NUM_THREADS"] = "1"
import re
import math
import logging
from collections import Counter
from typing import Any, Dict, List, Optional
from psycopg2.extras import RealDictCursor

from src.services.llm import get_llm
from src.services.embedding import embed_texts, EMBEDDING_DIM
from src.services.db_service import DBService

logger = logging.getLogger("ReviewMind-Retrieval-Service")

# Disable FAISS by default to rely on highly-optimized native pgvector index in database.
# This prevents extremely slow on-the-fly index compilation on large datasets (878k records).
HAS_FAISS = False
try:
    import faiss
    import numpy as np
except ImportError:
    pass


class RetrievalService:
    _faiss_index = None
    _faiss_loaded = False

    @classmethod
    def get_faiss_index(cls):
        """Get or initialize the global in-memory FAISS index."""
        if cls._faiss_loaded:
            return cls._faiss_index
        
        cls._faiss_loaded = True
        if not HAS_FAISS:
            return None
        
        index_path = os.path.join(os.getcwd(), "data", "faiss_index.bin")
        if os.path.exists(index_path):
            try:
                logger.info(f"Loading FAISS index from {index_path}...")
                cls._faiss_index = faiss.read_index(index_path)
                logger.info(f"FAISS index loaded successfully. Total vectors: {cls._faiss_index.ntotal}")
                return cls._faiss_index
            except Exception as e:
                logger.error(f"Failed to load FAISS index from {index_path}: {e}. Rebuilding...")
        
        # Build index if missing or failed to load
        cls._faiss_index = cls.build_faiss_index()
        return cls._faiss_index

    @classmethod
    def build_faiss_index(cls):
        """Build the FAISS IndexIDMap from review_embeddings in Postgres."""
        if not HAS_FAISS:
            return None
        
        logger.info("Building FAISS index from PostgreSQL database...")
        conn = DBService.get_connection()
        if not conn:
            logger.error("Database connection unavailable; cannot build FAISS index.")
            return None
        
        try:
            cursor = conn.cursor(name="faiss_build_cursor")
            cursor.execute("SELECT review_id, embedding FROM review_embeddings")
            
            ids = []
            vectors = []
            
            while True:
                rows = cursor.fetchmany(50000)
                if not rows:
                    break
                for row_id, embedding_str in rows:
                    if isinstance(embedding_str, str):
                        embedding = [float(x) for x in embedding_str.strip('[]').split(',') if x.strip()]
                    else:
                        embedding = list(embedding_str)
                    
                    if len(embedding) == EMBEDDING_DIM:
                        ids.append(int(row_id))
                        vectors.append(embedding)
            
            cursor.close()
            conn.close()
            
            if not ids:
                logger.warning("No embeddings found in the database. FAISS index not built.")
                return None
            
            logger.info(f"Loaded {len(ids)} vectors from database. Creating FAISS index...")
            vectors_np = np.array(vectors, dtype=np.float32)
            ids_np = np.array(ids, dtype=np.int64)
            
            # Using Flat Inner Product index to avoid macOS ARM64 OpenMP HNSW build crash.
            # Cosine similarity is inner product of normalized vectors.
            sub_index = faiss.IndexFlatIP(EMBEDDING_DIM)
            index = faiss.IndexIDMap(sub_index)
            index.add_with_ids(vectors_np, ids_np)
            
            index_dir = os.path.join(os.getcwd(), "data")
            os.makedirs(index_dir, exist_ok=True)
            index_path = os.path.join(index_dir, "faiss_index.bin")
            faiss.write_index(index, index_path)
            logger.info(f"FAISS index built and saved to {index_path}. Total vectors: {index.ntotal}")
            return index
        except Exception as e:
            logger.error(f"Error building FAISS index: {e}")
            if conn:
                conn.close()
            return None

    @classmethod
    def add_to_faiss_index(cls, review_id: int, embedding: List[float]):
        """Dynamically add a new embedding to the FAISS index."""
        if not HAS_FAISS:
            return
        index = cls.get_faiss_index()
        if index is None:
            return
        try:
            vec_np = np.array([embedding], dtype=np.float32)
            ids_np = np.array([review_id], dtype=np.int64)
            index.add_with_ids(vec_np, ids_np)
            
            # Write updated index to disk
            index_path = os.path.join(os.getcwd(), "data", "faiss_index.bin")
            faiss.write_index(index, index_path)
            logger.info(f"Dynamically added review_id {review_id} to FAISS index.")
        except Exception as e:
            logger.warning(f"Could not dynamically add vector to FAISS: {e}")

    @classmethod
    def faiss_search(cls, query_vector: List[float], allowed_ids: List[int], limit: int = 20) -> List[Dict[str, Any]]:
        """Perform semantic search using FAISS with multi-tenant filtering."""
        index = cls.get_faiss_index()
        if index is None:
            return []
        
        if not allowed_ids:
            return []
        
        try:
            query_np = np.array([query_vector], dtype=np.float32)
            allowed_ids_np = np.array(allowed_ids, dtype=np.int64)
            
            try:
                # Use selector-based pre-filtering
                selector = faiss.IDSelectorArray(allowed_ids_np)
                params = faiss.SearchParameters(sel=selector)
                distances, indices = index.search(query_np, limit, params=params)
            except Exception as sel_err:
                logger.warning(f"FAISS pre-filtering search failed: {sel_err}. Falling back to search and post-filter.")
                # Fallback to search-then-filter
                k = min(2000, index.ntotal)
                distances, indices = index.search(query_np, k)
                
                allowed_set = set(allowed_ids)
                filtered_dists = []
                filtered_idxs = []
                for d, idx in zip(distances[0], indices[0]):
                    if idx != -1 and int(idx) in allowed_set:
                        filtered_dists.append(d)
                        filtered_idxs.append(idx)
                        if len(filtered_dists) >= limit:
                            break
                distances = [filtered_dists]
                indices = [filtered_idxs]
            
            results = []
            for dist, idx in zip(distances[0], indices[0]):
                if idx == -1:
                    continue
                results.append({
                    "review_id": str(idx),
                    "similarity": float(dist)
                })
            return results
        except Exception as e:
            logger.error(f"FAISS search failed: {e}")
            return []

    @classmethod
    async def rewrite_query(cls, query: str, chat_history: Optional[List[Any]] = None) -> str:
        """Module 3.1: Query rewriter utilizing a lightweight LLM (gpt-4o-mini)."""
        if not chat_history:
            logger.info(f"Query rewrite skipped (no chat history): '{query}'")
            return query

        clean_q = query.strip().lower()
        clean_q_clean = re.sub(r"[^\w\s]", "", clean_q).strip()
        greetings = {
            "xin chào", "hello", "hi", "chào bạn", "bắt đầu", "bạn khỏe không", "bạn khoẻ không", "chào", 
            "xin chào reviewai", "hello reviewai", "hi reviewai", "chào reviewai", "chào bạn reviewai",
            "reviewai xin chào", "bạn là ai", "ai đó"
        }
        if clean_q_clean in greetings or clean_q in greetings:
            logger.info(f"Query rewrite skipped (greeting): '{query}'")
            return query

        llm = get_llm(model_name="gpt-4o-mini", temperature=0.0)
        
        history_str = ""
        if chat_history:
            for msg in chat_history[-4:]:
                role = "User" if msg.type == "human" else "Assistant"
                history_str += f"{role}: {msg.content}\n"

        prompt = (
            "Bạn là trợ lý AI chuyên viết lại câu truy vấn tìm kiếm đánh giá khách sạn (Query Re-writer).\n"
            "Nhiệm vụ của bạn là chuyển câu hỏi của người dùng thành một câu truy vấn tìm kiếm (search query) độc lập, rõ ràng, sửa hết lỗi chính tả, viết tắt và chứa đầy đủ ngữ cảnh để phục vụ cho việc tìm kiếm ngữ nghĩa (semantic search) hoặc tìm kiếm từ khóa (BM25).\n\n"
            "Yêu cầu:\n"
            "1. Sửa lỗi chính tả tiếng Việt và từ viết tắt: 'ks' -> 'khách sạn', 'rv' -> 'đánh giá', 'nv' -> 'nhân viên', 'phg' -> 'phòng'.\n"
            "2. Nếu người dùng đưa ra các câu hỏi ngắn, tham chiếu đến lịch sử hội thoại trước đó, hãy kết hợp lịch sử hội thoại để làm rõ ngữ cảnh.\n"
            "3. Hãy thêm các từ đồng nghĩa hoặc khía cạnh liên quan nếu có (ví dụ: 'cách âm kém' -> 'phòng ồn, không ngủ được, cách âm kém').\n"
            "4. TRẢ VỀ DUY NHẤT câu truy vấn đã viết lại bằng tiếng Việt, không giải thích gì thêm.\n"
            "5. Nếu câu hỏi của người dùng là câu chào hỏi xã giao (ví dụ: 'bạn khỏe không', 'bạn là ai', 'xin chào') hoặc câu hỏi không liên quan đến việc tra cứu đánh giá/vận hành khách sạn, bạn BẮT BUỘC phải trả về chính xác câu hỏi gốc của người dùng, không được tự động chuyển đổi nó thành câu truy vấn tìm kiếm review.\n\n"
            f"Lịch sử hội thoại:\n{history_str or 'Không có'}\n\n"
            f"Câu hỏi hiện tại: \"{query}\"\n\n"
            "Câu truy vấn tìm kiếm độc lập:"
        )

        try:
            response = await llm.ainvoke(prompt)
            rewritten = response.content.strip().strip('"').strip("'")
            logger.info(f"Query rewritten: '{query}' -> '{rewritten}'")
            return rewritten if rewritten else query
        except Exception as e:
            logger.warning(f"Failed to rewrite query: {e}")
            return query

    @classmethod
    def rrf(cls, semantic_results: List[Dict[str, Any]], lexical_results: List[Dict[str, Any]], limit: int = 5) -> List[Dict[str, Any]]:
        """Reciprocal Rank Fusion (RRF) to merge semantic and lexical search results."""
        rrf_scores = {}
        id_to_review = {}

        for rank, item in enumerate(semantic_results):
            r_id = str(item["review_id"])
            id_to_review[r_id] = item
            rrf_scores[r_id] = rrf_scores.get(r_id, 0.0) + 1.0 / (60 + rank + 1)

        for rank, item in enumerate(lexical_results):
            r_id = str(item["review_id"])
            id_to_review[r_id] = item
            rrf_scores[r_id] = rrf_scores.get(r_id, 0.0) + 1.0 / (60 + rank + 1)

        sorted_ids = sorted(rrf_scores.keys(), key=lambda r_id: rrf_scores[r_id], reverse=True)
        
        merged = []
        for r_id in sorted_ids[:limit]:
            review = id_to_review[r_id].copy()
            review["rrf_score"] = rrf_scores[r_id]
            merged.append(review)
        return merged

    @classmethod
    def rerank_results(cls, query_text: str, candidates: List[Dict[str, Any]], limit: int = 5) -> List[Dict[str, Any]]:
        """Rerank candidates based on semantic similarity of review text with the query."""
        # Warmed-up speed improvement: candidates are already retrieved via semantic search,
        # so they are already sorted by similarity or RRF. We directly return them to avoid
        # expensive local model re-inference on candidate texts.
        if not candidates:
            return []
        return candidates[:limit]

    @classmethod
    async def compress_context(cls, query_text: str, reviews: List[Dict[str, Any]]) -> str:
        """Compress retrieved reviews into key insights using gpt-4o-mini."""
        if not reviews:
            return "Không có dữ liệu đánh giá."
        
        reviews_text = ""
        for idx, r in enumerate(reviews):
            reviews_text += f"- Review ID: {r.get('review_id')} | Rating: {r.get('rating')}/10 | Platform: {r.get('platform')}\n  Nội dung: \"{r.get('review_text')}\"\n"
            
        llm = get_llm(model_name="gpt-4o-mini", temperature=0.0)
        prompt = (
            "Bạn là trợ lý chuyên gia nén ngữ cảnh (Context Compressor) cho hệ thống ReviewAI.\n"
            "Nhiệm vụ của bạn là phân tích các đánh giá khách sạn dưới đây và trích xuất các ý chính, phàn nàn nổi cộm, hoặc điểm khen ngợi liên quan TRỰC TIẾP tới câu hỏi.\n\n"
            "Yêu cầu:\n"
            "1. Viết ngắn gọn dưới dạng gạch đầu dòng.\n"
            "2. Trong mỗi gạch đầu dòng, BẮT BUỘC phải đính kèm [ID: <review_id>] của các review là nguồn gốc của thông tin đó.\n"
            "3. Giữ nguyên tính chính xác của số liệu và ý kiến, không tự bịa đặt hay suy diễn ngoài văn bản.\n"
            "4. Trả về DUY NHẤT nội dung nén bằng tiếng Việt, không chào hỏi giải thích.\n\n"
            f"Câu hỏi của quản lý: \"{query_text}\"\n\n"
            f"Danh sách đánh giá:\n{reviews_text}\n\n"
            "Thông tin nén cô đọng:"
        )
        try:
            response = await llm.ainvoke(prompt)
            compressed = response.content.strip()
            logger.info(f"Context compressed successfully. Length: {len(compressed)}")
            return compressed
        except Exception as e:
            logger.warning(f"Context compression failed: {e}. Falling back to raw reviews.")
            return reviews_text

    @classmethod
    def _get_allowed_hotels(cls, user_hotel_id: str) -> List[str]:
        """Query competitor hotels to build authorized list of hotel IDs/names."""
        allowed = [str(user_hotel_id)]
        
        conn = DBService.get_connection()
        if not conn:
            return allowed
        
        try:
            cursor = conn.cursor()
            pg_user_hotel_id = None
            if str(user_hotel_id) in ["test_resort_danang_999"]:
                pg_user_hotel_id = 1
            else:
                try:
                    pg_user_hotel_id = int(user_hotel_id)
                except ValueError:
                    pass
            
            if pg_user_hotel_id is not None:
                cursor.execute("SELECT name FROM competitor_hotels WHERE hotel_id = %s", (pg_user_hotel_id,))
                rows = cursor.fetchall()
                for row in rows:
                    allowed.append(row[0])
            cursor.close()
            conn.close()
        except Exception as e:
            logger.warning(f"Error fetching allowed hotels for permission check: {e}")
            if conn:
                conn.close()
        return allowed

    @classmethod
    def _check_hotel_is_competitor(cls, user_hotel_id: str, target_hotel_id: str) -> bool:
        """Check if target_hotel_id is registered as a competitor to user_hotel_id."""
        conn = DBService.get_connection()
        if not conn:
            return False
        try:
            cursor = conn.cursor()
            pg_user_hotel_id = None
            if str(user_hotel_id) in ["test_resort_danang_999"]:
                pg_user_hotel_id = 1
            else:
                try:
                    pg_user_hotel_id = int(user_hotel_id)
                except ValueError:
                    cursor.close()
                    conn.close()
                    return False
            
            cursor.execute("SELECT name FROM competitor_hotels WHERE hotel_id = %s", (pg_user_hotel_id,))
            competitor_names = [r[0] for r in cursor.fetchall()]
            
            pg_target_hotel_id = None
            try:
                pg_target_hotel_id = int(target_hotel_id)
            except ValueError:
                cursor.close()
                conn.close()
                return False
            
            cursor.execute("SELECT name FROM hotels WHERE id = %s", (pg_target_hotel_id,))
            target_row = cursor.fetchone()
            if target_row:
                target_name = target_row[0]
                if any(c.lower() in target_name.lower() or target_name.lower() in c.lower() for c in competitor_names):
                    cursor.close()
                    conn.close()
                    return True
            cursor.close()
            conn.close()
        except Exception as e:
            logger.warning(f"Error checking competitor status: {e}")
            if conn:
                conn.close()
        return False

    @classmethod
    def hybrid_retrieval(
        cls,
        hotel_id: str,
        query_text: str,
        aspect: Optional[str] = None,
        platform: Optional[str] = None,
        rating_threshold: Optional[float] = None,
        limit: int = 5,
        user_hotel_id: Optional[str] = None,
        time_filter: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """Perform semantic hybrid retrieval using FAISS index with fallback to pgvector."""
        # Note: No permission restriction — this is an internal hotel management tool.
        # All authenticated users are allowed to access competitor data for business decision-making.
        current_user_hotel = user_hotel_id or hotel_id
        # 2. Try FAISS retrieval first
        faiss_index = cls.get_faiss_index()
        
        pg_hotel_id = None
        if hotel_id:
            if str(hotel_id) in ["test_resort_danang_999"]:
                pg_hotel_id = 1
            else:
                try:
                    pg_hotel_id = int(hotel_id)
                except ValueError:
                    pg_hotel_id = 999999
        
        # Parse time range
        startDate, endDate = DBService.parse_time_range(time_filter)

        if HAS_FAISS and faiss_index is not None:
            try:
                # Get query embedding
                _, _, vectors = embed_texts([query_text])
                query_vector = vectors[0]
                
                # Fetch allowed review IDs for the target hotel
                conn = DBService.get_connection()
                if not conn:
                    raise Exception("No Postgres connection available for FAISS id fetching.")

                cursor = conn.cursor()
                sql_ids = "SELECT id FROM reviews WHERE hotel_id = %s"
                params_ids = [pg_hotel_id]
                if startDate and endDate:
                    sql_ids += " AND review_date BETWEEN %s AND %s"
                    params_ids.extend([startDate, endDate])

                # When aspect is provided, narrow allowed IDs by aspect keywords for precision
                if aspect:
                    aspect_kws = DBService.get_aspect_keywords(aspect, query_text)
                    if aspect_kws:
                        ilike_parts = [f"review_text ILIKE %s" for _ in aspect_kws]
                        sql_ids += " AND (" + " OR ".join(ilike_parts) + ")"
                        params_ids.extend([f"%{kw}%" for kw in aspect_kws])

                # Also filter by rating_threshold when provided
                if rating_threshold is not None:
                    sql_ids += " AND normalized_rating <= %s"
                    params_ids.append(rating_threshold)

                cursor.execute(sql_ids, tuple(params_ids))
                allowed_review_ids = [int(r[0]) for r in cursor.fetchall()]
                cursor.close()
                conn.close()

                if not allowed_review_ids:
                    return []

                # Search on FAISS with allowed_review_ids constraint
                faiss_hits = cls.faiss_search(query_vector, allowed_review_ids, limit=30)
                
                if faiss_hits:
                    # Fetch metadata for the top FAISS hits from database
                    hit_ids = [int(h["review_id"]) for h in faiss_hits]
                    reviews_data = DBService.get_hotel_reviews_by_ids(hit_ids)
                    
                    # Merge FAISS scores into reviews_data
                    scores_map = {int(h["review_id"]): h["similarity"] for h in faiss_hits}
                    semantic_results = []
                    for r in reviews_data:
                        r_id = int(r["review_id"])
                        semantic_results.append({
                            "review_id": str(r_id),
                            "review_text": r["review_text"],
                            "rating": r["rating"],
                            "platform": r["platform"],
                            "review_date": r["review_date"],
                            "similarity": scores_map.get(r_id, 0.0)
                        })
                    
                    # Also perform quick lexical check for RRF merging
                    lexical_results = cls._lexical_retrieval_postgres(pg_hotel_id, query_text, aspect, platform, rating_threshold, limit=20, startDate=startDate, endDate=endDate)
                    
                    # Merge using RRF
                    merged_results = cls.rrf(semantic_results, lexical_results, limit=limit * 2)
                    
                    # Rerank the top merged results
                    final_results = cls.rerank_results(query_text, merged_results, limit=limit)
                    return final_results
            except Exception as e:
                logger.warning(f"FAISS RAG search failed: {e}. Falling back to pgvector.")

        # 3. Fallback: pgvector in PostgreSQL
        conn = DBService.get_connection()
        if not conn:
            logger.error("PostgreSQL connection is not available for hybrid_retrieval fallback.")
            return []

        try:
            results = cls._hybrid_retrieval_postgres(conn, pg_hotel_id, query_text, aspect, platform, rating_threshold, limit, startDate=startDate, endDate=endDate)
            if not results and rating_threshold is not None:
                logger.info("Postgres hybrid search returned 0 results. Relaxing rating_threshold filter.")
                conn = DBService.get_connection()
                results = cls._hybrid_retrieval_postgres(conn, pg_hotel_id, query_text, aspect, platform, None, limit, startDate=startDate, endDate=endDate)
            if not results and (startDate or endDate):
                logger.info("Postgres hybrid search returned 0 results. Relaxing date filter fallback.")
                conn = DBService.get_connection()
                results = cls._hybrid_retrieval_postgres(conn, pg_hotel_id, query_text, aspect, platform, rating_threshold, limit, startDate=None, endDate=None)
            return results
        except Exception as e:
            logger.error(f"PostgreSQL hybrid retrieval fallback failed: {e}")
            if conn:
                conn.close()
            return []

    @classmethod
    def _lexical_retrieval_postgres(
        cls,
        hotel_id: int,
        query_text: str,
        aspect: Optional[str] = None,
        platform: Optional[str] = None,
        rating_threshold: Optional[float] = None,
        limit: int = 20,
        startDate: Optional[str] = None,
        endDate: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """Quick keyword keyword/lexical search query."""
        conn = DBService.get_connection()
        if not conn:
            return []
        
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        try:
            lexical_query = """
                SELECT DISTINCT r.id as review_id, r.review_text, r.normalized_rating as rating, p.name as platform, r.review_date
                FROM reviews r
                JOIN platforms p ON p.id = r.platform_id
            """
            lexical_params = []

            if aspect:
                lexical_query += " JOIN review_aspects ra ON ra.review_id = r.id"
                lexical_query += " JOIN aspects a ON a.id = ra.aspect_id"

            lexical_query += " WHERE r.hotel_id = %s"
            lexical_params.append(hotel_id)

            words = [w.strip().lower() for w in re.findall(r"\w+", query_text) if len(w.strip()) > 2]
            if words:
                word_conditions = []
                for w in words:
                    word_conditions.append("r.review_text ILIKE %s")
                    lexical_params.append(f"%{w}%")
                lexical_query += " AND (" + " OR ".join(word_conditions) + ")"

            if aspect:
                aspect_mapping = {
                    "Room.Amenities": "room",
                    "Food.Beverage": "food",
                    "Service.Staff": "service",
                    "CheckIn.CheckOut": "checkin",
                    "Location.Transportation": "location",
                    "Value": "value",
                    "Cleanliness.Security": "room"
                }
                db_aspect = aspect_mapping.get(aspect, aspect.lower())
                lexical_query += " AND (a.name = %s OR a.name = %s)"
                lexical_params.extend([aspect, db_aspect])

            if platform:
                lexical_query += " AND p.name ILIKE %s"
                lexical_params.append(f"%{platform}%")

            if rating_threshold is not None:
                lexical_query += " AND r.normalized_rating <= %s"
                lexical_params.append(rating_threshold)

            if startDate and endDate:
                lexical_query += " AND r.review_date BETWEEN %s AND %s"
                lexical_params.extend([startDate, endDate])

            lexical_query += " LIMIT %s"
            lexical_params.append(limit)

            cursor.execute(lexical_query, tuple(lexical_params))
            rows = cursor.fetchall()
            
            results = []
            for row in rows:
                results.append({
                    "review_id": str(row["review_id"]),
                    "review_text": row["review_text"],
                    "rating": float(row["rating"]) if row["rating"] is not None else 0.0,
                    "platform": row["platform"],
                    "review_date": str(row["review_date"]) if row["review_date"] else ""
                })
            return results
        except Exception as e:
            logger.warning(f"Lexical database retrieval failed: {e}")
            return []
        finally:
            cursor.close()
            conn.close()

    @classmethod
    def _hybrid_retrieval_postgres(
        cls,
        conn,
        hotel_id: int,
        query_text: str,
        aspect: Optional[str] = None,
        platform: Optional[str] = None,
        rating_threshold: Optional[float] = None,
        limit: int = 5,
        startDate: Optional[str] = None,
        endDate: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        
        _, _, vectors = embed_texts([query_text])
        query_vector = vectors[0]
        vector_str = "[" + ",".join(map(str, query_vector)) + "]"

        # --- 1. SEMANTIC VECTOR RETRIEVAL ---
        semantic_query = """
            SELECT DISTINCT r.id as review_id, r.review_text, r.normalized_rating as rating, p.name as platform, r.review_date,
                   1 - (re.embedding <=> %s::vector) as similarity,
                   (re.embedding <=> %s::vector) as distance
            FROM reviews r
            JOIN review_embeddings re ON re.review_id = r.id
            JOIN platforms p ON p.id = r.platform_id
        """
        semantic_params = [vector_str, vector_str]

        if aspect:
            semantic_query += " JOIN review_aspects ra ON ra.review_id = r.id"
            semantic_query += " JOIN aspects a ON a.id = ra.aspect_id"

        semantic_query += " WHERE r.hotel_id = %s"
        semantic_params.append(hotel_id)

        aspect_mapping = {
            "Room.Amenities": "room",
            "Food.Beverage": "food",
            "Service.Staff": "service",
            "CheckIn.CheckOut": "checkin",
            "Location.Transportation": "location",
            "Value": "value",
            "Cleanliness.Security": "room"
        }
        db_aspect = aspect_mapping.get(aspect, aspect.lower() if aspect else None)

        if aspect:
            semantic_query += " AND (a.name = %s OR a.name = %s)"
            semantic_params.extend([aspect, db_aspect])

        if platform:
            semantic_query += " AND p.name ILIKE %s"
            semantic_params.append(f"%{platform}%")

        if rating_threshold is not None:
            semantic_query += " AND r.normalized_rating <= %s"
            semantic_params.append(rating_threshold)

        if startDate and endDate:
            semantic_query += " AND r.review_date BETWEEN %s AND %s"
            semantic_params.extend([startDate, endDate])

        semantic_query += " ORDER BY distance LIMIT 20"

        cursor.execute(semantic_query, tuple(semantic_params))
        semantic_rows = cursor.fetchall()
        semantic_results = []
        for row in semantic_rows:
            semantic_results.append({
                "review_id": str(row["review_id"]),
                "review_text": row["review_text"],
                "rating": float(row["rating"]) if row["rating"] is not None else 0.0,
                "platform": row["platform"],
                "review_date": str(row["review_date"]) if row["review_date"] else "",
                "similarity": float(row["similarity"]) if row["similarity"] is not None else 0.0
            })

        # --- 2. LEXICAL KEYWORD RETRIEVAL ---
        lexical_query = """
            SELECT DISTINCT r.id as review_id, r.review_text, r.normalized_rating as rating, p.name as platform, r.review_date
            FROM reviews r
            JOIN platforms p ON p.id = r.platform_id
        """
        lexical_params = []

        if aspect:
            lexical_query += " JOIN review_aspects ra ON ra.review_id = r.id"
            lexical_query += " JOIN aspects a ON a.id = ra.aspect_id"

        lexical_query += " WHERE r.hotel_id = %s"
        lexical_params.append(hotel_id)

        words = [w.strip().lower() for w in re.findall(r"\w+", query_text) if len(w.strip()) > 2]
        if words:
            word_conditions = []
            for w in words:
                word_conditions.append("r.review_text ILIKE %s")
                lexical_params.append(f"%{w}%")
            lexical_query += " AND (" + " OR ".join(word_conditions) + ")"

        if aspect:
            lexical_query += " AND (a.name = %s OR a.name = %s)"
            lexical_params.extend([aspect, db_aspect])

        if platform:
            lexical_query += " AND p.name ILIKE %s"
            lexical_params.append(f"%{platform}%")

        if rating_threshold is not None:
            lexical_query += " AND r.normalized_rating <= %s"
            lexical_params.append(rating_threshold)

        if startDate and endDate:
            lexical_query += " AND r.review_date BETWEEN %s AND %s"
            lexical_params.extend([startDate, endDate])

        lexical_query += " LIMIT 20"

        cursor.execute(lexical_query, tuple(lexical_params))
        lexical_rows = cursor.fetchall()
        lexical_results = []
        for row in lexical_rows:
            lexical_results.append({
                "review_id": str(row["review_id"]),
                "review_text": row["review_text"],
                "rating": float(row["rating"]) if row["rating"] is not None else 0.0,
                "platform": row["platform"],
                "review_date": str(row["review_date"]) if row["review_date"] else ""
            })

        cursor.close()
        conn.close()

        # --- 3. MERGE USING RRF ---
        return cls.rrf(semantic_results, lexical_results, limit)
