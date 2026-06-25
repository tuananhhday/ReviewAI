import re
import math
import logging
from collections import Counter
from typing import Any, Dict, List, Optional
from psycopg2.extras import RealDictCursor

from src.services.llm import get_llm
from src.services.embedding import embed_texts
from src.services.db_service import DBService

logger = logging.getLogger("ReviewMind-Retrieval-Service")



class RetrievalService:
    @classmethod
    async def rewrite_query(cls, query: str, chat_history: Optional[List[Any]] = None) -> str:
        """Module 3.1: Query rewriter utilizing a lightweight LLM (gpt-4o-mini)."""
        # Exclude simple greetings and social talk from re-writing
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

        # Semantic ranks
        for rank, item in enumerate(semantic_results):
            r_id = item["review_id"]
            id_to_review[r_id] = item
            rrf_scores[r_id] = rrf_scores.get(r_id, 0.0) + 1.0 / (60 + rank + 1)

        # Lexical ranks
        for rank, item in enumerate(lexical_results):
            r_id = item["review_id"]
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
    def hybrid_retrieval(
        cls,
        hotel_id: str,
        query_text: str,
        aspect: Optional[str] = None,
        platform: Optional[str] = None,
        rating_threshold: Optional[float] = None,
        limit: int = 5
    ) -> List[Dict[str, Any]]:
        """Perform semantic hybrid RAG vector search combined with metadata filters."""
        conn = DBService.get_connection()
        if not conn:
            logger.error("PostgreSQL connection is not available for hybrid_retrieval.")
            return []

        pg_hotel_id = None
        if hotel_id:
            if str(hotel_id) == "test_resort_danang_999":
                pg_hotel_id = 1
            else:
                try:
                    pg_hotel_id = int(hotel_id)
                except ValueError:
                    pg_hotel_id = 999999

        try:
            results = cls._hybrid_retrieval_postgres(conn, pg_hotel_id, query_text, aspect, platform, rating_threshold, limit)
            # Fallback: Relax rating threshold if empty results
            if not results and rating_threshold is not None:
                logger.info("Postgres hybrid search returned 0 results. Relaxing rating_threshold filter.")
                conn = DBService.get_connection()
                results = cls._hybrid_retrieval_postgres(conn, pg_hotel_id, query_text, aspect, platform, None, limit)
            return results
        except Exception as e:
            logger.error(f"PostgreSQL hybrid retrieval failed: {e}")
            if conn:
                conn.close()
            return []


    @classmethod
    def _hybrid_retrieval_postgres(
        cls,
        conn,
        hotel_id: int,
        query_text: str,
        aspect: Optional[str] = None,
        platform: Optional[str] = None,
        rating_threshold: Optional[float] = None,
        limit: int = 5
    ) -> List[Dict[str, Any]]:
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        
        # Calculate embedding vector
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
            semantic_query += " AND (a.name = %s OR a.name = %s)"
            semantic_params.extend([aspect, db_aspect])

        if platform:
            semantic_query += " AND p.name ILIKE %s"
            semantic_params.append(f"%{platform}%")

        if rating_threshold is not None:
            semantic_query += " AND r.normalized_rating <= %s"
            semantic_params.append(rating_threshold)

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

        # Keyword term conditions (lexical keyword matching)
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


