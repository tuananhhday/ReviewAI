import time
import logging
import datetime
import asyncio
from src.agents.state import AgentState, append_agent_path, add_latency, add_error
from src.services.db_service import DBService
from src.utils.cache import stats_cache, make_cache_key

logger = logging.getLogger("ReviewMind-Data-Agent")


def _fetch_own_recommendations(hotel_id):
    import psycopg2.extras
    from src.services.db_service import DBService
    conn = DBService.get_connection()
    if not conn:
        return []
    try:
        cursor = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor if psycopg2 else None)
        cursor.execute(
            """
            SELECT id, title, action_detail, priority_level, expected_impact_score, estimated_effort, owner_team, status
            FROM recommendations
            WHERE hotel_id = %s
            ORDER BY expected_impact_score DESC
            """,
            (str(hotel_id),)
        )
        return [dict(row) for row in cursor.fetchall()]
    except Exception as e:
        logging.getLogger("ReviewMind-Data-Agent").warning(f"Failed to fetch recommendations: {e}")
        return []
    finally:
        if 'cursor' in locals():
            cursor.close()
        conn.close()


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
        if intent in ("SUMMARY_TODAY", "SUMMARY_LATEST"):
            # Check review stats today or fallback
            if intent == "SUMMARY_TODAY":
                today_stats = await asyncio.to_thread(DBService.get_today_review_stats, hotel_id, today_str)
                today_count = today_stats.get("today_count", 0)
            else:
                today_count = 0
                today_stats = {}
                
            latest_date = await asyncio.to_thread(DBService.get_latest_review_date, hotel_id)
            latest_reviews = await asyncio.to_thread(DBService.get_latest_reviews, hotel_id, limit=5)
            
            # Fetch issue clusters & recommendations
            issue_clusters = await asyncio.to_thread(DBService.get_issue_clusters, hotel_id)
            
            recs = []
            try:
                recs = await asyncio.to_thread(_fetch_own_recommendations, hotel_id)
            except Exception as rec_err:
                logger.warning(f"Failed to fetch recommendations in data_agent: {rec_err}")
                
            # Build stats state for return
            if intent == "SUMMARY_TODAY" and today_count > 0:
                stats_state = {
                    "today_count": today_count,
                    "average_rating": today_stats.get("average_rating", 0.0),
                    "negative_count": today_stats.get("negative_count", 0),
                    "positive_count": today_stats.get("positive_count", 0),
                    "neutral_count": today_stats.get("neutral_count", 0),
                    "platform_breakdown": today_stats.get("platform_breakdown", {}),
                    "latest_review_date": today_str,
                    "message_type": "TODAY_REVIEWS",
                    "latest_reviews": latest_reviews
                }
            else:
                stats_state = {
                    "today_count": 0,
                    "latest_review_date": latest_date,
                    "latest_reviews": latest_reviews,
                    "message_type": "NO_REVIEW_TODAY_WITH_LATEST_FALLBACK" if intent == "SUMMARY_TODAY" else "LATEST_REVIEWS"
                }
                
            # Build grounded context for LLM
            context_parts = []
            context_parts.append("### THỐNG KÊ REVIEW:")
            if intent == "SUMMARY_TODAY" and today_count > 0:
                context_parts.append(f"  - Số review mới hôm nay ({today_str}): {today_count}")
                context_parts.append(f"  - Điểm rating trung bình hôm nay: {today_stats.get('average_rating')}/10")
                context_parts.append(f"  - Phân bổ cảm xúc: Tích cực: {today_stats.get('positive_count')} | Tiêu cực: {today_stats.get('negative_count')} | Trung lập: {today_stats.get('neutral_count')}")
                if today_stats.get("platform_breakdown"):
                    context_parts.append(f"  - Phân bổ theo nền tảng: {today_stats.get('platform_breakdown')}")
            else:
                context_parts.append(f"  - Hôm nay ({today_str}) chưa có review mới.")
                if latest_date:
                    context_parts.append(f"  - Ngày có review mới nhất trong hệ thống: {latest_date}")
            
            if latest_reviews:
                context_parts.append("\n### ĐÁNH GIÁ GẦN NHẤT LÀM DẪN CHỨNG:")
                for idx, r in enumerate(latest_reviews, 1):
                    context_parts.append(
                        f"  {idx}. [ID: {r.get('review_id')} | Platform: {r.get('platform')} | Rating: {r.get('rating')}/10 | Ngày: {r.get('review_date')}]\n"
                        f"     Nội dung: \"{r.get('review_text')}\""
                    )
            
            if issue_clusters:
                context_parts.append("\n### CỤM LỖI VẬN HÀNH HIỆN TẠI:")
                for idx, c in enumerate(issue_clusters[:3], 1):
                    context_parts.append(
                        f"  {idx}. Cụm lỗi: {c.get('cluster_name')} | Tần suất: {c.get('review_count')} lần "
                        f"| Mức độ nghiêm trọng: {c.get('severity_level')} | Điểm ưu tiên: {c.get('priority_score') or c.get('impact_score') or 0.0}\n"
                        f"     Tóm tắt: {c.get('cluster_summary') or c.get('issue_summary')}"
                    )
                    
            if recs:
                context_parts.append("\n### ĐỀ XUẤT HÀNH ĐỘNG CẢI THIỆN:")
                for idx, r in enumerate(recs[:3], 1):
                    context_parts.append(
                        f"  {idx}. Đề xuất: {r.get('title')} | Ưu tiên: {r.get('priority_level')} | Phụ trách: {r.get('owner_team')}\n"
                        f"     Chi tiết: {r.get('action_detail')}"
                    )
                    
            grounded_context = "\n".join(context_parts)
            
            # Setup prompt and call LLM
            from src.services.llm import get_llm
            from langchain_core.messages import SystemMessage, HumanMessage
            
            llm = get_llm()
            
            prompt_persona = (
                "Bạn là ReviewAI, trợ lý phân tích dữ liệu và tư vấn vận hành cấp cao dành riêng cho QUẢN LÝ KHÁCH SẠN.\n"
                "Hãy viết một báo cáo tóm tắt tình hình dữ liệu đánh giá của khách sạn theo đúng cấu trúc yêu cầu.\n\n"
                "QUY TẮC CẤU TRÚC PHẢN HỒI (BẮT BUỘC TUÂN THỦ MỖI KHI TÓM TẮT HÔM NAY/GẦN NHẤT):\n"
                "Tóm tắt nhanh hôm nay:\n"
                "1. Tình trạng dữ liệu\n"
                "   - Nêu rõ có bao nhiêu review mới hôm nay. Nếu không có review hôm nay, bắt buộc viết nguyên văn câu: 'Hôm nay chưa có review mới trong dữ liệu. Đánh giá mới nhất trong hệ thống là ngày [ngày review mới nhất]'.\n"
                "2. KPI chính\n"
                "   - Nêu tổng số review mới, rating trung bình, phân bổ cảm xúc, platform nhiều review nhất nếu có.\n"
                "3. Vấn đề nổi bật\n"
                "   - Liệt kê tối đa 3 cụm lỗi vận hành lớn nhất kèm tần suất và mức độ ưu tiên, bộ phận chịu trách nhiệm chính từ dữ liệu được cung cấp.\n"
                "4. Review cần chú ý\n"
                "   - Trích dẫn 2-3 review tiêu cực quan trọng làm dẫn chứng. Bắt buộc giữ định dạng chuẩn:\n"
                "     - [ID: review_id | Platform: platform_name | Rating: rating_score/10 | Ngày: yyyy-mm-dd] \"trích dẫn ngắn...\"\n"
                "5. Hành động ưu tiên hôm nay\n"
                "   - Đề xuất 3 hành động cụ thể, bộ phận chịu trách nhiệm chính dựa trên phần đề xuất hành động cải thiện được cung cấp.\n"
                "6. Độ tin cậy\n"
                "   - Đánh giá độ tin cậy (Cao/Trung bình/Thấp) và giải thích ngắn gọn.\n\n"
                "Tuyệt đối KHÔNG chào hỏi xã giao kiểu 'Kính chào Quý khách'. Sử dụng đại từ như 'Tôi xin báo cáo...', 'Báo cáo tình hình vận hành...'"
            )
            
            user_msg = (
                f"Câu hỏi của quản lý: Tóm tắt tình hình review mới nhất và hoạt động vận hành cần lưu ý.\n"
                f"Dữ liệu được cung cấp từ CSDL:\n{grounded_context}"
            )
            
            try:
                llm_response = await asyncio.wait_for(
                    llm.ainvoke([SystemMessage(content=prompt_persona), HumanMessage(content=user_msg)]),
                    timeout=25.0
                )
                ans = str(llm_response.content).strip()
            except Exception as llm_err:
                logger.warning(f"LLM synthesis failed in data_agent: {llm_err}. Falling back to deterministic output.")
                ans_parts = []
                if intent == "SUMMARY_TODAY":
                    ans_parts.append("Hôm nay chưa có review mới trong dữ liệu của khách sạn này.")
                    if latest_date:
                        ans_parts.append(f"Đánh giá mới nhất trong hệ thống là ngày {latest_date}.")
                else:
                    ans_parts.append(f"### TÓM TẮT ĐÁNH GIÁ MỚI NHẤT (Ngày {latest_date or today_str}):")
                for i, rev in enumerate(latest_reviews, 1):
                    txt_snippet = rev["review_text"][:120].strip() + "..."
                    ans_parts.append(f"{i}. [ID: {rev['review_id']} | Platform: {rev['platform']} | Rating: {rev['rating']}/10] \"{txt_snippet}\"")
                ans = "\n".join(ans_parts)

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
                stats_db = await asyncio.to_thread(DBService.get_review_stats, hotel_id, filters)
                platforms_db = await asyncio.to_thread(DBService.get_platform_breakdown, hotel_id, filters)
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
            "retrieved_reviews": stats_state.get("latest_reviews", []) if intent in ("SUMMARY_TODAY", "SUMMARY_LATEST") else [],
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
