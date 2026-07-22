"""Profile each stage of the chatbot pipeline to identify bottlenecks."""
import sys, time
sys.path.insert(0, '.')

import asyncio

async def profile_pipeline(query: str, hotel_id: str = "9086"):
    timings = {}

    # Stage 1: Query Rewrite (LLM call #1 - only when has history)
    t0 = time.perf_counter()
    from src.services.retrieval import RetrievalService
    # Simulate with history to trigger rewrite
    from langchain_core.messages import HumanMessage
    fake_history = [HumanMessage(content="khách sạn có bao nhiêu review?")]
    rewritten = await RetrievalService.rewrite_query(query, fake_history)
    timings["1_query_rewrite_LLM"] = time.perf_counter() - t0
    print(f"[{timings['1_query_rewrite_LLM']:.2f}s] 1. Query Rewrite: '{query}' -> '{rewritten}'")

    # Stage 2: Analyze Query (LLM call #2)
    t0 = time.perf_counter()
    from src.services.chatbot_pipeline import ChatbotPipelineService
    analysis = await ChatbotPipelineService.analyze_query(rewritten)
    timings["2_analyze_query_LLM"] = time.perf_counter() - t0
    print(f"[{timings['2_analyze_query_LLM']:.2f}s] 2. Analyze Query: intent={analysis.intent}")

    # Stage 3: embed_texts (local model inference)
    t0 = time.perf_counter()
    from src.services.embedding import embed_texts
    _, _, vecs = embed_texts([rewritten])
    timings["3_embed_query"] = time.perf_counter() - t0
    print(f"[{timings['3_embed_query']:.2f}s] 3. Embed query (local model)")

    # Stage 4: pgvector semantic search
    t0 = time.perf_counter()
    from src.services.db_service import DBService
    from psycopg2.extras import RealDictCursor
    conn = DBService.get_connection()
    cursor = conn.cursor(cursor_factory=RealDictCursor)
    vector_str = "[" + ",".join(map(str, vecs[0])) + "]"
    cursor.execute("""
        SELECT DISTINCT r.id as review_id, r.review_text, r.normalized_rating as rating
        FROM reviews r
        JOIN review_embeddings re ON re.review_id = r.id
        JOIN platforms p ON p.id = r.platform_id
        WHERE r.hotel_id = %s AND r.normalized_rating <= 6.5
        ORDER BY re.embedding <=> %s::vector
        LIMIT 20
    """, (9086, vector_str))
    rows = cursor.fetchall()
    cursor.close(); conn.close()
    timings["4_pgvector_search"] = time.perf_counter() - t0
    print(f"[{timings['4_pgvector_search']:.2f}s] 4. pgvector semantic search ({len(rows)} results)")

    # Stage 5: DB query_data (NEGATIVE_REVIEWS SQL)
    t0 = time.perf_counter()
    filters = analysis.filters.model_dump()
    stats = DBService.query_data(hotel_id, analysis.intent, filters)
    timings["5_db_query_data"] = time.perf_counter() - t0
    print(f"[{timings['5_db_query_data']:.2f}s] 5. DB query_data(): keys={list(stats.keys())}")

    # Stage 6: hybrid_retrieval full
    t0 = time.perf_counter()
    reviews = DBService.hybrid_retrieval(
        hotel_id=hotel_id,
        query_text=rewritten,
        aspect=filters.get("aspect"),
        platform=filters.get("platform"),
        rating_threshold=filters.get("rating_threshold"),
        limit=20,
        user_hotel_id=hotel_id,
        time_filter=filters.get("time_filter")
    )
    timings["6_hybrid_retrieval_full"] = time.perf_counter() - t0
    print(f"[{timings['6_hybrid_retrieval_full']:.2f}s] 6. hybrid_retrieval full ({len(reviews)} results)")

    # Stage 7: issue_clusters
    t0 = time.perf_counter()
    clusters = DBService.get_issue_clusters(hotel_id)
    timings["7_issue_clusters"] = time.perf_counter() - t0
    print(f"[{timings['7_issue_clusters']:.2f}s] 7. get_issue_clusters ({len(clusters)} clusters)")

    # Stage 8: LLM final answer (LLM call #3)
    # Skipping here as it's ~1-3s depending on output length

    print()
    print("=" * 50)
    total_measured = sum(timings.values())
    print(f"Total measured: {total_measured:.2f}s")
    for k, v in sorted(timings.items(), key=lambda x: -x[1]):
        bar = "█" * int(v / total_measured * 30)
        print(f"  {k:45s}: {v:.2f}s  {bar}")

asyncio.run(profile_pipeline("lấy cho tôi 20 đánh giá tiêu cực phàn nàn về nhân viên", "9086"))
