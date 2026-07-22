import time
import logging
import asyncio
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from src.agents.state import AgentState, append_agent_path, add_latency, add_error
from src.services.db_service import DBService
from src.services.llm import get_llm

logger = logging.getLogger("ReviewMind-Competitor-Agent")


def _match_competitor_from_query(query: str, competitor_list: list) -> dict | None:
    """Try to find a specific competitor mentioned by name in the user query."""
    q_lower = query.lower()
    best_match = None
    best_score = 0
    for comp in competitor_list:
        name = (comp.get("name") or "").lower()
        if not name:
            continue
        # Exact substring match
        if name in q_lower:
            score = len(name)
            if score > best_score:
                best_score = score
                best_match = comp
        else:
            # Try matching individual words (at least 2 significant words)
            words = [w for w in name.split() if len(w) > 2]
            matched_words = sum(1 for w in words if w in q_lower)
            if matched_words >= 2 and matched_words > best_score:
                best_score = matched_words
                best_match = comp
    return best_match


def _compute_rating_comparison(hotel_id, competitor_ids: list) -> list:
    """Compute rating comparisons on-the-fly from the reviews table."""
    import psycopg2.extras
    conn = DBService.get_connection()
    if not conn:
        return []
    try:
        cursor = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        # Get our hotel stats
        cursor.execute(
            "SELECT AVG(normalized_rating) as avg_rating, COUNT(*) as count FROM reviews WHERE hotel_id = %s",
            (int(hotel_id),)
        )
        our_stats = cursor.fetchone()
        our_avg = float(our_stats["avg_rating"]) if our_stats and our_stats["avg_rating"] else 0.0
        our_count = our_stats["count"] if our_stats else 0

        comparisons = []
        for comp_id in competitor_ids:
            # Get competitor name
            cursor.execute(
                "SELECT name FROM competitor_hotels WHERE id = %s",
                (comp_id,)
            )
            name_row = cursor.fetchone()
            comp_name = name_row["name"] if name_row else f"Competitor {comp_id}"

            # Check if competitor has reviews in our system
            cursor.execute(
                "SELECT AVG(normalized_rating) as avg_rating, COUNT(*) as count FROM reviews WHERE hotel_id = %s",
                (comp_id,)
            )
            comp_stats = cursor.fetchone()
            comp_avg = float(comp_stats["avg_rating"]) if comp_stats and comp_stats["avg_rating"] else None
            comp_count = comp_stats["count"] if comp_stats else 0

            comparisons.append({
                "competitor_name": comp_name,
                "competitor_id": comp_id,
                "aspect_name": "General Rating",
                "hotel_score": round(our_avg, 2),
                "competitor_score": round(comp_avg, 2) if comp_avg is not None else None,
                "score_gap": round(our_avg - comp_avg, 2) if comp_avg is not None else None,
                "sample_size_hotel": our_count,
                "sample_size_competitor": comp_count,
                "comparison_date": str(__import__('datetime').date.today()),
            })
        return comparisons
    except Exception as e:
        logger.warning(f"Failed to compute rating comparison: {e}")
        return []
    finally:
        if 'cursor' in locals():
            cursor.close()
        conn.close()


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
        logging.getLogger("ReviewMind-Competitor-Agent").warning(f"Failed to fetch recommendations: {e}")
        return []
    finally:
        if 'cursor' in locals():
            cursor.close()
        conn.close()


async def competitor_agent(state: AgentState) -> dict:
    """Competitor Agent: list or compare competitor hotels.
    
    Handles intents:
    - COMPETITOR_LIST
    - COMPETITOR_COMPARISON
    """
    start_time = time.perf_counter()
    agent_name = "competitor_agent"
    
    if state.get("blocked"):
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        return {
            "agent_path": new_path,
            "latency": new_latency
        }
        
    hotel_id = state.get("hotel_id")
    intent = state.get("intent", "COMPETITOR_LIST")
    filters = state.get("filters", {})
    messages = state.get("messages", [])
    
    logger.info(f"Multi-Agent [Competitor Agent]: Processing competitors for intent: {intent}")
    
    try:
        # 1. Verify hotel_id
        if not hotel_id:
            ans = "Cảnh báo: Không xác định được mã khách sạn (hotel_id) để truy vấn đối thủ."
            latency_ms = (time.perf_counter() - start_time) * 1000
            new_path = append_agent_path(state, agent_name)
            new_latency = add_latency(state, agent_name, latency_ms)
            return {
                "draft_answer": ans,
                "response": ans,
                "final_answer": ans,
                "competitor_data": [],
                "evidence": [],
                "agent_path": new_path,
                "latency": new_latency
            }

        # 2. Get registered competitor hotels list
        competitor_list = await asyncio.to_thread(DBService.get_hotel_competitors, hotel_id)
        
        # 3. Handle NO COMPETITORS configured
        if not competitor_list:
            ans = "Hiện tại hệ thống chưa có dữ liệu đối thủ được cấu hình cho khách sạn này, nên tôi chưa thể liệt kê hoặc so sánh chính xác."
            latency_ms = (time.perf_counter() - start_time) * 1000
            new_path = append_agent_path(state, agent_name)
            new_latency = add_latency(state, agent_name, latency_ms)
            
            new_messages = list(messages)
            new_messages.append(AIMessage(content=ans))
            return {
                "draft_answer": ans,
                "response": ans,
                "final_answer": ans,
                "messages": new_messages,
                "competitor_data": [],
                "evidence": [],
                "agent_path": new_path,
                "latency": new_latency
            }

        # 4. Handle COMPETITOR_LIST (Only lists competitors, no comparison)
        if intent == "COMPETITOR_LIST":
            ans_parts = [
                "### DANH SÁCH KHÁCH SẠN ĐỐI THỦ CẠNH TRANH CỦA CƠ SỞ:",
                "Dưới đây là các khách sạn đối thủ cạnh tranh đã được cấu hình trong hệ thống:"
            ]
            for idx, comp in enumerate(competitor_list, 1):
                star_str = f" ⭐ {comp['star_rating']} sao" if comp.get("star_rating") else ""
                ans_parts.append(f"  {idx}. **{comp['name']}** (Địa chỉ: {comp.get('address', 'N/A')}){star_str}")
            ans = "\n".join(ans_parts)
            
            evidence_mapped = []
            for comp in competitor_list:
                evidence_mapped.append({
                    "type": "competitor",
                    "quote": f"Khách sạn đối thủ: {comp['name']} (ID: {comp['id']})",
                    "source_table": "competitor_hotels"
                })
                
            latency_ms = (time.perf_counter() - start_time) * 1000
            new_path = append_agent_path(state, agent_name)
            new_latency = add_latency(state, agent_name, latency_ms)
            
            new_messages = list(messages)
            new_messages.append(AIMessage(content=ans))
            return {
                "draft_answer": ans,
                "response": ans,
                "final_answer": ans,
                "messages": new_messages,
                "competitor_data": competitor_list,
                "evidence": evidence_mapped,
                "agent_path": new_path,
                "latency": new_latency
            }

        # 5. Handle COMPETITOR_COMPARISON
        # Fetch comparison scores
        comp_scores = []
        try:
            comp_data = await asyncio.to_thread(DBService.query_data, hotel_id, "COMPETITOR_COMPARISON", filters)
            comp_scores = comp_data.get("competitor_comparisons", [])
        except Exception as e:
            logger.warning(f"Failed to fetch competitor comparison details: {e}")
            
        # Fetch our hotel's own issues and recommendations to ground the competitor comparison response
        own_issues = []
        own_recommendations = []
        try:
            own_issues = await asyncio.to_thread(DBService.get_issue_clusters, hotel_id)
            own_recommendations = await asyncio.to_thread(_fetch_own_recommendations, hotel_id)
        except Exception as own_err:
            logger.warning(f"Failed to fetch own issues/recs for competitor analysis: {own_err}")
            
        # Fetch our hotel name/info
        hotel_info = await asyncio.to_thread(DBService.get_hotel_info, hotel_id)
        hotel_name = hotel_info.get("name", "Khách sạn của chúng ta")

        context_parts = [
            f"### KHÁCH SẠN CỦA CHÚNG TA: {hotel_name}",
            "\n### KHÁCH SẠN ĐỐI THỦ CỦA CHÚNG TA:"
        ]
        for comp in competitor_list:
            context_parts.append(f"- ID: {comp['id']} | Tên: {comp['name']}")

        # Try to match a specific competitor from the user's query
        specific_competitor = _match_competitor_from_query(
            state.get("query", "") or state.get("raw_query", ""),
            competitor_list
        )
        if specific_competitor:
            logger.info(f"Matched specific competitor: {specific_competitor['name']} (ID: {specific_competitor['id']})")
            filters_with_comp = dict(filters)
            filters_with_comp["competitor_hotel_id"] = str(specific_competitor["id"])
        else:
            filters_with_comp = filters
            
        if comp_scores:
            context_parts.append("\n### THÔNG SỐ SO SÁNH ĐIỂM SỐ RATING:")
            for comp in comp_scores:
                score_str = f"{comp.get('competitor_score')}" if comp.get("competitor_score") is not None else "Chưa có dữ liệu"
                gap_str = f"{comp.get('score_gap'):+.2f}" if comp.get("score_gap") is not None else "N/A"
                context_parts.append(
                    f"  - Đối thủ: {comp.get('competitor_name')} "
                    f"| Điểm của chúng ta: {comp.get('hotel_score')} "
                    f"| Điểm đối thủ: {score_str} "
                    f"| Chênh lệch: {gap_str} | Khía cạnh: {comp.get('aspect_name')}"
                )
        else:
            # No pre-computed scores: compute on-the-fly from reviews table
            comp_ids = [c["id"] for c in ([specific_competitor] if specific_competitor else competitor_list)]
            computed_scores = await asyncio.to_thread(_compute_rating_comparison, hotel_id, comp_ids)
            if computed_scores:
                comp_scores = computed_scores
                context_parts.append("\n### THÔNG SỐ SO SÁNH ĐIỂM SỐ RATING (tính toán trực tiếp từ dữ liệu review):")
                for comp in computed_scores:
                    score_str = f"{comp['competitor_score']}" if comp.get("competitor_score") is not None else "Chưa có dữ liệu"
                    gap_str = f"{comp['score_gap']:+.2f}" if comp.get("score_gap") is not None else "N/A"
                    context_parts.append(
                        f"  - Đối thủ: {comp['competitor_name']} "
                        f"| Điểm của chúng ta: {comp['hotel_score']} "
                        f"| Điểm đối thủ: {score_str} "
                        f"| Chênh lệch: {gap_str}"
                        f"| Số mẫu chúng ta: {comp['sample_size_hotel']}"
                        f"| Số mẫu đối thủ: {comp['sample_size_competitor']}"
                    )
            else:
                context_parts.append("\n(Chưa có bảng so sánh rating được tính toán sẵn cho các đối thủ này).")

        if own_issues:
            context_parts.append("\n### CÁC VẤN ĐỀ VẬN HÀNH NỘI BỘ CỦA KHÁCH SẠN CHÚNG TA:")
            for idx, c in enumerate(own_issues, 1):
                context_parts.append(
                    f"  {idx}. Cụm lỗi: {c.get('cluster_name')} | Tần suất: {c.get('review_count')} lần "
                    f"| Mức độ nghiêm trọng: {c.get('severity_level')} | Điểm ưu tiên: {c.get('priority_score') or c.get('impact_score') or 0.0}\n"
                    f"     Tóm tắt: {c.get('cluster_summary') or c.get('issue_summary')}"
                )
                
        if own_recommendations:
            context_parts.append("\n### ĐỀ XUẤT HÀNH ĐỘNG CẢI THIỆN ĐÃ LẬP CHO KHÁCH SẠN CHÚNG TA:")
            for idx, r in enumerate(own_recommendations, 1):
                context_parts.append(
                    f"  {idx}. Đề xuất: {r.get('title')} | Ưu tiên: {r.get('priority_level')} | Phụ trách: {r.get('owner_team')}\n"
                    f"     Chi tiết: {r.get('action_detail')}"
                )

        grounded_context = "\n".join(context_parts)

        # Detect if user is asking for improvement plan
        user_query = state.get("query", "") or state.get("raw_query", "")
        q_lower = user_query.lower()
        wants_improvement = any(k in q_lower for k in [
            "cải thiện", "cai thien", "cần làm gì", "phải làm gì", "nâng cao",
            "khắc phục", "hành động", "kế hoạch"
        ])
        
        # Call LLM to summarize comparisons
        llm = get_llm()
        
        improvement_instruction = ""
        if wants_improvement:
            improvement_instruction = (
                "\n6. BẮT BUỘC đưa ra KẾ HOẠCH HÀNH ĐỘNG CỤ THỂ với format:\n"
                "   - Hành động trong 24h: [hành động cụ thể + bộ phận phụ trách]\n"
                "   - Hành động trong 48h: [hành động cụ thể + bộ phận phụ trách]\n"
                "   - Hành động trong 1 tuần: [hành động cụ thể + bộ phận phụ trách]\n"
                "   - KPI đo lường: [chỉ số cụ thể để đánh giá hiệu quả]\n"
            )
        
        persona_prompt = (
            "Bạn là ReviewAI, trợ lý phân tích dữ liệu và tư vấn vận hành cấp cao dành riêng cho QUẢN LÝ KHÁCH SẠN.\n"
            "Hãy tổng hợp và so sánh tình hình của khách sạn chúng ta với đối thủ cạnh tranh dựa trên dữ liệu được cung cấp.\n\n"
            "QUY TẮC PHẢN HỒI (BẮT BUỘC TUÂN THỦ):\n"
            "1. Tuyệt đối KHÔNG chào hỏi xã giao kiểu 'Kính chào Quý khách'.\n"
            "2. Chỉ ra điểm mạnh và điểm kém hơn so với đối thủ dựa trên bảng so sánh rating (chênh lệch âm là điểm yếu).\n"
            "3. Đối chiếu trực tiếp các khía cạnh yếu đó với các cụm lỗi thực tế và hành động khắc phục tương ứng của khách sạn được cung cấp.\n"
            "4. Đưa ra đề xuất cải tiến cụ thể, thiết thực để vượt qua đối thủ (ví dụ: 'Để cải thiện khía cạnh Room kém đối thủ 1.2 điểm, chúng ta cần xử lý cụm lỗi Vệ sinh phòng chưa tốt bằng cách...').\n"
            "5. Không bịa đặt số liệu hay tên đối thủ nằm ngoài dữ liệu được cung cấp. Tuyệt đối KHÔNG dùng 'Nếu...' khi đã có dữ liệu thực tế.\n"
            f"{improvement_instruction}"
        )
        
        user_msg = (
            f"Dữ liệu được cung cấp:\n{grounded_context}\n\n"
            "Hãy soạn thảo báo cáo so sánh cạnh tranh chi tiết với đối thủ và chỉ rõ các cụm lỗi cần sửa và hành động khắc phục cụ thể để nâng cao năng lực cạnh tranh."
        )
        
        messages_payload = [
            SystemMessage(content=persona_prompt),
            HumanMessage(content=user_msg)
        ]
        
        try:
            llm_response = await asyncio.wait_for(
                llm.ainvoke(messages_payload),
                timeout=45.0
            )
            ans = str(llm_response.content)
        except (asyncio.TimeoutError, TimeoutError):
            logger.warning("Multi-Agent [Competitor Agent]: LLM timed out, using raw comparison data.")
            ans = f"Báo cáo so sánh đối thủ:\n{grounded_context}"
            
        evidence_mapped = []
        for comp in competitor_list:
            evidence_mapped.append({
                "type": "competitor",
                "quote": f"Khách sạn đối thủ: {comp['name']}",
                "source_table": "competitor_hotels"
            })
            
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        
        new_messages = list(messages)
        new_messages.append(AIMessage(content=ans))
        
        return {
            "draft_answer": ans,
            "response": ans,
            "final_answer": ans,
            "messages": new_messages,
            "competitor_data": competitor_list,
            "evidence": evidence_mapped,
            "agent_path": new_path,
            "latency": new_latency
        }
    except Exception as e:
        logger.error(f"Multi-Agent [Competitor Agent] failed: {e}")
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
