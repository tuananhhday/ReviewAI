import time
import logging
import datetime
from src.agents.state import AgentState, append_agent_path, add_latency, add_error
from src.services.db_service import DBService
from src.utils.cache import stats_cache, make_cache_key

logger = logging.getLogger("ReviewMind-Data-Agent")


async def data_agent(state: AgentState) -> dict:
    """Data Agent: queries review statistics directly using raw SQL without LLM/RAG.
    
    Handles intents:
    - SUMMARY_TODAY (with latest review fallback if today count is 0)
    - SUMMARY_LATEST (summarizes latest review stats)
    - REVIEW_COUNT (returns review count statistical breakdown)
    """
    start_time = time.perf_counter()
    agent_name = "data_agent"
    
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
    
    logger.info(f"Multi-Agent [Data Agent]: Processing stats via SQL for intent: {intent}")
    
    try:
        # 1. Verify hotel_id
        if not hotel_id:
            ans = "Cảnh báo: Không xác định được mã khách sạn (hotel_id) để thực hiện truy vấn thống kê."
            latency_ms = (time.perf_counter() - start_time) * 1000
            new_path = append_agent_path(state, agent_name)
            new_latency = add_latency(state, agent_name, latency_ms)
            return {
                "draft_answer": ans,
                "response": ans,
                "final_answer": ans,
                "stats": {"data_warning": "Missing hotel_id"},
                "evidence": [],
                "agent_path": new_path,
                "latency": new_latency
            }

        today_str = datetime.date.today().strftime("%Y-%m-%d")
        
        # 2. Process based on intent
        if intent == "SUMMARY_TODAY":
            # Check review stats today
            today_stats = DBService.get_today_review_stats(hotel_id, today_str)
            today_count = today_stats.get("today_count", 0)
            
            if today_count > 0:
                # We have reviews today
                avg_rating = today_stats.get("average_rating", 0.0)
                neg_cnt = today_stats.get("negative_count", 0)
                pos_cnt = today_stats.get("positive_count", 0)
                neu_cnt = today_stats.get("neutral_count", 0)
                plat_bd = today_stats.get("platform_breakdown", {})
                
                ans_parts = [
                    f"### TÓM TẮT ĐÁNH GIÁ HÔM NAY ({today_str}):",
                    f"  - **Số lượng đánh giá hôm nay**: {today_count}",
                    f"  - **Rating trung bình**: {avg_rating}/10",
                    f"  - **Tích cực**: {pos_cnt} | Tiêu cực: {neg_cnt} | Trung lập: {neu_cnt}"
                ]
                if plat_bd:
                    ans_parts.append("\n**Theo nền tảng:**")
                    for p, c in plat_bd.items():
                        ans_parts.append(f"  - {p}: {c} review(s)")
                ans = "\n".join(ans_parts)
                
                stats_state = {
                    "today_count": today_count,
                    "average_rating": avg_rating,
                    "negative_count": neg_cnt,
                    "positive_count": pos_cnt,
                    "neutral_count": neu_cnt,
                    "platform_breakdown": plat_bd,
                    "latest_review_date": today_str,
                    "message_type": "TODAY_REVIEWS"
                }
                
                evidence_mapped = [{
                    "type": "stat",
                    "source_table": "reviews",
                    "metric": "today_reviews",
                    "value": today_count,
                    "filter": {"date": today_str}
                }]
            else:
                # today_count == 0: Fallback to latest review date
                latest_date = DBService.get_latest_review_date(hotel_id)
                latest_reviews = DBService.get_latest_reviews(hotel_id, limit=5)
                
                stats_state = {
                    "today_count": 0,
                    "latest_review_date": latest_date,
                    "latest_reviews": latest_reviews,
                    "message_type": "NO_REVIEW_TODAY_WITH_LATEST_FALLBACK"
                }
                
                # Build fallback answer
                if latest_date:
                    ans_parts = [
                        "Hôm nay chưa có review mới trong dữ liệu của khách sạn này.",
                        f"Dữ liệu review mới nhất trong hệ thống là ngày {latest_date}.",
                        "\nTóm tắt nhanh theo dữ liệu gần nhất để anh/chị vẫn nắm được tình hình:",
                    ]
                    # List some latest reviews as context
                    for i, rev in enumerate(latest_reviews, 1):
                        txt_snippet = rev["review_text"][:120].strip() + "..."
                        ans_parts.append(f"{i}. [ID: {rev['review_id']} | Platform: {rev['platform']} | Rating: {rev['rating']}/10] \"{txt_snippet}\"")
                    
                    ans_parts.append("\nLưu ý: phần tóm tắt trên dựa trên dữ liệu gần nhất trong hệ thống, không phải review phát sinh trong hôm nay.")
                    ans = "\n".join(ans_parts)
                else:
                    ans = (
                        "Hôm nay chưa có review mới trong dữ liệu của khách sạn này.\n"
                        "Hiện tại chưa có bất kỳ dữ liệu đánh giá nào của khách sạn này được ghi nhận trong hệ thống."
                    )
                
                evidence_mapped = []
                for r in latest_reviews:
                    evidence_mapped.append({
                        "type": "review_quote",
                        "review_id": str(r["review_id"]),
                        "platform": r["platform"],
                        "rating": float(r["rating"]),
                        "review_date": str(r["review_date"]),
                        "quote": r["review_text"][:150],
                        "source_table": "reviews"
                    })
                    
        elif intent == "SUMMARY_LATEST":
            latest_date = DBService.get_latest_review_date(hotel_id)
            latest_reviews = DBService.get_latest_reviews(hotel_id, limit=5)
            
            stats_state = {
                "latest_review_date": latest_date,
                "latest_reviews": latest_reviews
            }
            
            if latest_date:
                ans_parts = [
                    f"### TÓM TẮT ĐÁNH GIÁ MỚI NHẤT (Ngày {latest_date}):",
                    "Dưới đây là danh sách các đánh giá mới nhất của khách sạn để anh/chị theo dõi:"
                ]
                for i, rev in enumerate(latest_reviews, 1):
                    txt_snippet = rev["review_text"][:120].strip() + "..."
                    ans_parts.append(f"{i}. [ID: {rev['review_id']} | Platform: {rev['platform']} | Rating: {rev['rating']}/10] \"{txt_snippet}\"")
                ans = "\n".join(ans_parts)
            else:
                ans = "Hệ thống chưa ghi nhận bất kỳ đánh giá nào cho khách sạn này."
                
            evidence_mapped = []
            for r in latest_reviews:
                evidence_mapped.append({
                    "type": "review_quote",
                    "review_id": str(r["review_id"]),
                    "platform": r["platform"],
                    "rating": float(r["rating"]),
                    "review_date": str(r["review_date"]),
                    "quote": r["review_text"][:150],
                    "source_table": "reviews"
                })
                
        else: # REVIEW_COUNT / default
            cache_key = make_cache_key("stats_new", hotel_id, filters)
            cached = stats_cache.get(cache_key)
            if cached:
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
            
            stats_state = {
                "total_reviews": total_reviews,
                "average_rating": average_rating,
                "negative_count": negative_count,
                "positive_count": positive_count,
                "neutral_count": neutral_count,
                "platform_breakdown": platforms_db,
                "latest_review_date": latest_review_date,
                "time_range_used": time_range_used
            }
            
            if total_reviews == 0:
                ans = "Hiện tại hệ thống chưa tìm thấy dữ liệu thống kê phù hợp với các bộ lọc đã chọn."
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
                ans = "\n".join(ans_parts)
                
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
        logger.error(f"Multi-Agent [Data Agent] failed: {e}")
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
