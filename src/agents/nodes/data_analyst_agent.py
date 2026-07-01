import time
import logging
from src.agents.state import AgentState, append_agent_path, add_latency, add_error
from src.services.db_service import DBService
from src.utils.cache import stats_cache, make_cache_key

logger = logging.getLogger("ReviewMind-DataAnalyst-Agent")


async def data_analyst_agent(state: AgentState) -> dict:
    """Data Analyst Agent: queries review statistics directly using raw SQL without LLM/RAG."""
    start_time = time.perf_counter()
    agent_name = "data_analyst_agent"
    
    if state.get("blocked"):
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        return {
            "agent_path": new_path,
            "latency": new_latency
        }
        
    hotel_id = state.get("hotel_id")
    filters = state.get("filters", {})
    intent = state.get("intent", "REVIEW_COUNT")
    messages = state.get("messages", [])
    
    logger.info(f"Multi-Agent [Data Analyst]: Processing stats via SQL for intent: {intent}")
    
    try:
        # 1. Check for missing hotel_id
        if not hotel_id:
            ans = "Cảnh báo: Không xác định được mã khách sạn (hotel_id) để thực hiện truy vấn thống kê."
            latency_ms = (time.perf_counter() - start_time) * 1000
            new_path = append_agent_path(state, agent_name)
            new_latency = add_latency(state, agent_name, latency_ms)
            
            return {
                "draft_answer": ans,
                "response": ans,
                "final_answer": ans,
                "stats": {
                    "data_warning": "Missing hotel_id"
                },
                "evidence": [],
                "agent_path": new_path,
                "latency": new_latency
            }

        # 2. Fetch stats and platform breakdown (with cache)
        cache_key = make_cache_key("stats", hotel_id, filters)
        cached = stats_cache.get(cache_key)
        if cached:
            logger.info("Multi-Agent [Data Analyst]: Stats cache hit.")
            stats_db, platforms_db = cached
        else:
            stats_db = DBService.get_review_stats(hotel_id, filters)
            platforms_db = DBService.get_platform_breakdown(hotel_id, filters)
            stats_cache.set(cache_key, (stats_db, platforms_db))
        
        total_reviews = stats_db.get("total_reviews", 0)
        average_rating = stats_db.get("average_rating", 0.0)
        negative_count = stats_db.get("negative_count", 0)
        positive_count = stats_db.get("positive_count", 0)
        neutral_count = stats_db.get("neutral_count", 0)
        latest_review_date = stats_db.get("latest_review_date")
        time_range_used = stats_db.get("time_range_used", "All time")
        
        data_warning = None
        if total_reviews == 0:
            data_warning = "No reviews found for selected criteria"
            
        stats_state = {
            "total_reviews": total_reviews,
            "average_rating": average_rating,
            "negative_count": negative_count,
            "positive_count": positive_count,
            "neutral_count": neutral_count,
            "platform_breakdown": platforms_db,
            "latest_review_date": latest_review_date,
            "time_range_used": time_range_used,
            "data_warning": data_warning
        }
        
        # 3. Format deterministic answer text without calling LLM
        if total_reviews == 0:
            ans = "Khoảng thời gian này chưa có review mới."
        else:
            time_str = f" trong khoảng thời gian ({time_range_used})" if time_range_used != "All time" else ""
            ans_parts = [
                f"### BÁO CÁO THỐNG KÊ KHÁCH SẠN{time_str.upper()}:",
                f"  - **Tổng số đánh giá**: {total_reviews}",
                f"  - **Điểm đánh giá trung bình**: {average_rating}/10",
                f"  - **Số đánh giá tích cực**: {positive_count} review(s)",
                f"  - **Số đánh giá tiêu cực**: {negative_count} review(s)",
                f"  - **Số đánh giá trung lập**: {neutral_count} review(s)"
            ]
            
            if platforms_db:
                ans_parts.append("\n**Phân bổ theo nền tảng:**")
                for plat, cnt in platforms_db.items():
                    ans_parts.append(f"  - {plat}: {cnt} review(s)")
                    
            if latest_review_date:
                ans_parts.append(f"\n*Ngày có review mới nhất trong hệ thống: {latest_review_date}*")
                
            ans = "\n".join(ans_parts)

        # 4. Format evidence with type "stat"
        evidence_mapped = []
        if total_reviews > 0:
            evidence_mapped.append({
                "type": "stat",
                "source_table": "reviews",
                "metric": "total_reviews",
                "value": total_reviews,
                "filter": filters
            })
            evidence_mapped.append({
                "type": "stat",
                "source_table": "reviews",
                "metric": "average_rating",
                "value": average_rating,
                "filter": filters
            })

        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        
        # Merge response message to history
        from langchain_core.messages import AIMessage
        new_messages = list(messages)
        new_messages.append(AIMessage(content=ans))
        
        return {
            "draft_answer": ans,
            "response": ans,
            "final_answer": ans,
            "messages": new_messages,
            "stats": stats_state,
            "evidence": evidence_mapped,
            "agent_path": new_path,
            "latency": new_latency
        }
    except Exception as e:
        logger.error(f"Multi-Agent [Data Analyst] failed: {e}")
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        new_errors = add_error(state, agent_name, e)
        
        fallback_msg = "Chưa đủ dữ liệu để kết luận."
        return {
            "draft_answer": fallback_msg,
            "response": fallback_msg,
            "final_answer": fallback_msg,
            "agent_path": new_path,
            "latency": new_latency,
            "errors": new_errors,
            "evidence": []
        }
