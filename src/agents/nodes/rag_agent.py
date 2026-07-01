import time
import re
import json
import asyncio
import logging
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from src.agents.state import AgentState, append_agent_path, add_latency, add_error
from src.services.db_service import DBService
from src.services.llm import get_llm

logger = logging.getLogger("ReviewMind-RAG-Agent")


async def rag_agent(state: AgentState) -> dict:
    """RAG Agent: Fetches reviews, statistics, issues, or comparisons from DB and drafts response."""
    start_time = time.perf_counter()
    agent_name = "rag_agent"
    
    if state.get("blocked"):
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        return {
            "agent_path": new_path,
            "latency": new_latency
        }
        
    query_text = state.get("query", "") or state.get("raw_query", "")
    hotel_id = state.get("hotel_id")
    context = state.get("context", "")
    intent = state.get("intent", "GENERAL")
    filters = state.get("filters", {})
    messages = state.get("messages", [])
    
    logger.info(f"Multi-Agent [RAG Agent]: Fetching data & drafting response for intent: {intent}")
    
    try:
        # 1. Resolve hotel_id
        extracted_hotel_id = hotel_id
        if not extracted_hotel_id and context:
            match = re.search(r"Hotel Name:\s*([^\n]+)", context)
            if match:
                extracted_hotel_id = match.group(1).strip()
                
        pg_hotel_id = None
        if extracted_hotel_id:
            if str(extracted_hotel_id) in ["test_resort_danang_999"]:
                pg_hotel_id = 1
            else:
                try:
                    pg_hotel_id = int(extracted_hotel_id)
                except ValueError:
                    pg_hotel_id = 999999
                    
        # 2. Check time filter and generate time warning
        time_filter_warning = ""
        time_filter = filters.get("time_filter") or filters.get("fromDate")
        if intent != "SUMMARY_TODAY" and time_filter and pg_hotel_id:
            startDate, endDate = DBService.parse_time_range(time_filter)
            if startDate and endDate:
                conn = DBService.get_connection()
                if conn:
                    cursor = conn.cursor()
                    try:
                        cursor.execute(
                            "SELECT COUNT(*) FROM reviews WHERE hotel_id = %s AND review_date BETWEEN %s AND %s",
                            (pg_hotel_id, startDate, endDate)
                        )
                        cnt = cursor.fetchone()[0]
                        if cnt == 0:
                            cursor.execute("SELECT MAX(review_date) FROM reviews WHERE hotel_id = %s", (pg_hotel_id,))
                            max_date = cursor.fetchone()[0]
                            max_date_str = str(max_date) if max_date else "N/A"
                            time_filter_warning = (
                                f"### CẢNH BÁO DỮ LIỆU THỜI GIAN:\n"
                                f"  - Khoảng thời gian yêu cầu: {time_filter} (từ {startDate} đến {endDate}) KHÔNG CÓ REVIEW nào trong database.\n"
                                f"  - Ngày có review mới nhất trong hệ thống là: {max_date_str}.\n"
                                f"  - Bạn PHẢI mở đầu câu trả lời bằng cách thông báo rõ: 'Khoảng thời gian này hiện chưa có đánh giá mới. Đánh giá mới nhất được ghi nhận là ngày {max_date_str}.'.\n"
                                f"  - Sau đó, hãy chủ động phân tích dữ liệu đánh giá lịch sử gần đây nhất được cung cấp dưới đây để làm thông tin tham khảo cho quản lý vận hành khách sạn."
                            )
                    except Exception as e:
                        logger.warning(f"Failed to check time filter count: {e}")
                    finally:
                        cursor.close()
                        conn.close()

        # 3. Retrieve DB data based on intent
        aspect = filters.get("aspect")
        platform = filters.get("platform")
        rating_threshold = filters.get("rating_threshold") or filters.get("ratingLt")
        
        is_explicitly_negative = (
            intent in ["NEGATIVE_REVIEWS", "weaknesses"] 
            or filters.get("sentiment") == "negative"
        )
        if not is_explicitly_negative:
            rating_threshold = None

        relevant_reviews = []
        issue_clusters = []
        # Extract dynamically requested limit from query
        limit = 5
        digit_match = re.search(r"\b(\d+)\b", query_text)
        if digit_match:
            limit = min(int(digit_match.group(1)), 8)

        relevant_reviews = []
        issue_clusters = []
        competitor_comparisons = []
        negative_reviews_stats = {}

        if extracted_hotel_id:
            # Query reviews
            try:
                relevant_reviews = await asyncio.to_thread(
                    DBService.hybrid_retrieval,
                    hotel_id=extracted_hotel_id,
                    query_text=query_text,
                    aspect=aspect,
                    platform=platform,
                    rating_threshold=rating_threshold,
                    limit=limit,
                    user_hotel_id=hotel_id,
                    time_filter=time_filter
                )
            except Exception as e:
                logger.warning(f"hybrid_retrieval failed: {e}")

            # Query negative stats
            if intent == "NEGATIVE_REVIEWS":
                try:
                    negative_reviews_stats = await asyncio.to_thread(
                        DBService.query_data,
                        extracted_hotel_id,
                        "NEGATIVE_REVIEWS",
                        filters
                    )
                except Exception as e:
                    logger.warning(f"NEGATIVE_REVIEWS stats failed: {e}")

            # Query issues clusters — only for relevant intents
            if intent in ("ISSUE_CLUSTER", "ACTION_RECOMMENDATION"):
                try:
                    issue_clusters = await asyncio.to_thread(
                        DBService.get_issue_clusters,
                        extracted_hotel_id
                    )
                except Exception as e:
                    logger.warning(f"get_issue_clusters failed: {e}")

            # Query competitor data
            if intent == "COMPETITOR_COMPARISON":
                try:
                    comp_data = await asyncio.to_thread(
                        DBService.query_data,
                        extracted_hotel_id,
                        "COMPETITOR_COMPARISON",
                        filters
                    )
                    competitor_comparisons = comp_data.get("competitor_comparisons", [])
                except Exception as e:
                    logger.warning(f"COMPETITOR_COMPARISON failed: {e}")

        # Competitor fallback short-circuit
        if intent == "COMPETITOR_COMPARISON":
            valid_comps = [c for c in competitor_comparisons if c.get("competitor_score") is not None]
            if not valid_comps:
                response_text = (
                    "Hiện chưa có dữ liệu so sánh đối thủ được tính toán sẵn trong hệ thống. "
                    "Anh/chị có thể chỉ định ID cụ thể của khách sạn muốn so sánh "
                    "(ví dụ: 'so sánh với khách sạn ID 2') để tôi lấy dữ liệu trực tiếp."
                )
                latency_ms = (time.perf_counter() - start_time) * 1000
                new_path = append_agent_path(state, agent_name)
                new_latency = add_latency(state, agent_name, latency_ms)
                return {
                    "draft_answer": response_text,
                    "response": response_text,
                    "final_answer": response_text,
                    "agent_path": new_path,
                    "latency": new_latency,
                    "evidence": [],
                    "metadata": {
                        "intent": "COMPETITOR_COMPARISON",
                        "filters": filters,
                        "confidence": 1.0,
                        "short_circuit": True
                    }
                }

        # Format retrieved_reviews with minimum keys
        retrieved_mapped = []
        for r in relevant_reviews:
            retrieved_mapped.append({
                "review_id": str(r.get("review_id", "")),
                "hotel_id": r.get("hotel_id") or pg_hotel_id,
                "platform": r.get("platform", "Unknown"),
                "rating": float(r.get("rating", 0.0) if r.get("rating") is not None else 0.0),
                "review_date": str(r.get("review_date") or ""),
                "review_text": r.get("review_text", ""),
                "aspect": r.get("aspect") or r.get("aspect_name"),
                "sentiment": r.get("sentiment") or r.get("sentiment_name"),
                "score": float(r.get("score", 1.0) if r.get("score") is not None else 1.0)
            })

        # Format evidence list with crop requirement
        evidence_mapped = []
        for r in retrieved_mapped:
            raw_text = r["review_text"]
            if raw_text:
                # Crop quote between 250 and 350 characters
                quote = raw_text[:300] if len(raw_text) > 300 else raw_text
            else:
                quote = ""
            
            if quote:
                evidence_mapped.append({
                    "type": "review_quote",
                    "review_id": r["review_id"],
                    "platform": r["platform"],
                    "rating": r["rating"],
                    "review_date": r["review_date"],
                    "quote": quote,
                    "score": r["score"],
                    "source_table": "reviews"
                })

        # Fallback if no reviews and no comparisons
        if not retrieved_mapped and not competitor_comparisons and not negative_reviews_stats:
            logger.info("Multi-Agent [RAG Agent]: No reviews found. Short-circuiting with fallback answer.")
            ans = "Chưa đủ dữ liệu để kết luận."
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
                "evidence": [],
                "retrieved_reviews": [],
                "agent_path": new_path,
                "latency": new_latency
            }

        # EVIDENCE_QUOTES optimization - skip LLM to optimize speed
        if intent == "EVIDENCE_QUOTES":
            logger.info("Multi-Agent [RAG Agent]: EVIDENCE_QUOTES detected. Formulating direct response.")
            ans_lines = ["Dưới đây là các đánh giá gốc trích xuất từ database:"]
            for idx, r in enumerate(retrieved_mapped[:limit]):
                ans_lines.append(
                    f"{idx+1}. [ID: {r['review_id']} | Platform: {r['platform']} | Rating: {r['rating']}/10 | Ngày: {r['review_date']}]\n"
                    f"   \"{r['review_text']}\""
                )
            ans = "\n\n".join(ans_lines)
            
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
                "evidence": evidence_mapped,
                "retrieved_reviews": retrieved_mapped,
                "agent_path": new_path,
                "latency": new_latency
            }

        # 4. Formulate context for other intents
        context_parts = []
        if pg_hotel_id:
            conn = DBService.get_connection()
            if conn:
                cursor = conn.cursor()
                try:
                    cursor.execute(
                        "SELECT DISTINCT p.name FROM reviews r JOIN platforms p ON p.id = r.platform_id WHERE r.hotel_id = %s",
                        (pg_hotel_id,)
                    )
                    active_plats = [row[0] for row in cursor.fetchall()]
                    if active_plats:
                        context_parts.append(f"### CÁC NỀN TẢNG CÓ DỮ LIỆU ĐÁNH GIÁ TRONG DB: {', '.join(active_plats)}")
                except Exception as e:
                    logger.warning(f"Failed to fetch active platforms: {e}")
                finally:
                    cursor.close()
                    conn.close()

        if time_filter_warning:
            context_parts.append(time_filter_warning)

        if intent == "NEGATIVE_REVIEWS" and negative_reviews_stats:
            aspect_filter_used = negative_reviews_stats.get("aspect_filter")
            time_label = f" trong khoảng thời gian '{time_filter}'" if time_filter else " tổng quan"
            aspect_label = f" | Lọc theo khía cạnh: {aspect_filter_used}" if aspect_filter_used else ""
            context_parts.append(f"### THỐNG KÊ ĐÁNH GIÁ TIÊU CỰC (ID: {extracted_hotel_id}){time_label}{aspect_label}:")
            context_parts.append(f"  - Tổng số đánh giá tiêu cực khớp bộ lọc (rating <= {negative_reviews_stats.get('rating_threshold', 6.5)}): {negative_reviews_stats.get('total_count', 0)}")
            stats_reviews = negative_reviews_stats.get("reviews", [])
            if stats_reviews:
                context_parts.append(f"### TOP {len(stats_reviews)} ĐÁNH GIÁ TIÊU CỰC MỚI NHẤT TỪ DATABASE (SẮP XẾP THEO NGÀY MỚI NHẤT):")
                for idx, r in enumerate(stats_reviews[:limit]):
                    context_parts.append(
                        f"  {idx + 1}. [ID: {r.get('review_id')} | Rating: {r.get('rating')}/10 | Platform: {r.get('platform')} | Ngày: {r.get('review_date') or 'N/A'}]\n"
                        f"     Nội dung: \"{r.get('review_text')}\""
                    )

        if retrieved_mapped:
            context_parts.append("### ĐÁNH GIÁ LIÊN QUAN TRÍCH XUẤT TỪ DATABASE:")
            for idx, r in enumerate(retrieved_mapped[:limit]):
                context_parts.append(
                    f"  {idx + 1}. [ID: {r['review_id']} | Rating: {r['rating']}/10 | Platform: {r['platform']} | Ngày: {r['review_date'] or 'N/A'}]\n"
                    f"     Nội dung: \"{r['review_text']}\""
                )

        if issue_clusters:
            context_parts.append("### CÁC CỤM LỖI VẬN HÀNH HIỆN TẠI CỦA KHÁCH SẠN:")
            for idx, c in enumerate(issue_clusters[:10]):
                context_parts.append(
                    f"  - Cụm lỗi: {c.get('cluster_name')} | Tần suất: {c.get('review_count') or c.get('frequency', 0)} lần "
                    f"| Độ nghiêm trọng: {c.get('severity_level')} | Điểm ưu tiên: {c.get('priority_score')}\n"
                    f"    Tóm tắt: {c.get('cluster_summary') or c.get('issue_summary', '')}"
                )

        if competitor_comparisons:
            context_parts.append(f"### DỮ LIỆU SO SÁNH ĐỐI THỦ CẠNH TRANH ({len(competitor_comparisons)} đối thủ):")
            for idx, comp in enumerate(competitor_comparisons[:20]):
                score_str = f"{comp.get('competitor_score')}" if comp.get("competitor_score") is not None else "Chưa có dữ liệu"
                gap_str = f"{comp.get('score_gap'):+.2f}" if comp.get("score_gap") is not None else "N/A"
                context_parts.append(
                    f"  {idx + 1}. Đối thủ: {comp.get('competitor_name')} "
                    f"| Điểm của chúng ta: {comp.get('hotel_score')} "
                    f"| Điểm đối thủ: {score_str} "
                    f"| Chênh lệch: {gap_str} "
                    f"| Ngày: {comp.get('comparison_date')}"
                )

        grounded_context = "\n".join(context_parts)

        # Add stats and issues to evidence_mapped
        if intent == "NEGATIVE_REVIEWS" and negative_reviews_stats:
            evidence_mapped.append({
                "type": "stat",
                "quote": f"Tổng số review tiêu cực: {negative_reviews_stats.get('total_count', 0)} (ngưỡng rating <= {negative_reviews_stats.get('rating_threshold', 6.5)})",
                "source_table": "reviews"
            })
        for c in issue_clusters[:3]:
            evidence_mapped.append({
                "type": "issue",
                "quote": f"Cụm lỗi: {c.get('cluster_name')} - Tần suất: {c.get('review_count') or c.get('frequency', 0)} lần. Điểm ưu tiên: {c.get('priority_score')}.",
                "source_table": "issue_clusters"
            })

        # 6. Prompt LLM to draft answer
        persona_prompt = (
            "Bạn là ReviewAI, trợ lý phân tích dữ liệu và tư vấn vận hành cấp cao dành riêng cho QUẢN LÝ KHÁCH SẠN.\n\n"
            "MỤC TIÊU VÀ PHONG CÁCH PHẢN HỒI:\n"
            "1. ĐÚNG VAI TRÒ CHUYÊN GIA: Trả lời theo góc nhìn quản trị nội bộ: tập trung vào số liệu, chỉ ra bản chất sự cố và gợi ý hành động cụ thể cho bộ phận vận hành. Không xưng hô \"Chào Quý Khách\", \"Kính chào Quý khách\" với người dùng.\n"
            "2. NGOẠI LỆ TONE GIỌNG PUBLIC REPLIES: Chỉ khi người dùng yêu cầu thực hiện Intent REVIEW_REPLY bạn mới đóng vai Public Relations và xưng hô lịch sự với khách hàng.\n"
            "3. QUY TẮC BẰNG CHỨNG (EVIDENCE TRUTHFULNESS):\n"
            "   - BẮT BUỘC phải trích dẫn dẫn chứng review gốc có thật từ database context kèm nguồn rõ ràng:\n"
            "     [ID: review_id | Platform: TripAdvisor | Rating: 2/10 | Ngày: yyyy-mm-dd] \"trích dẫn ngắn...\"\n"
            "   - Nếu không tìm thấy đoạn review phù hợp, hãy ghi rõ: \"Hiện tại hệ thống chưa tìm thấy văn bản review gốc phù hợp với yêu cầu này trong dữ liệu.\" Không được bịa review.\n"
            "   - XỬ LÝ BẤT ĐỒNG NGÔN NGỮ: Giữ nguyên văn bản gốc trong ngoặc kép [ID: ...], dịch nghĩa cốt lõi tiếng Việt bên ngoài ngoặc kép.\n"
            "4. XỬ LÝ SỐ LIỆU: Không bịa số liệu. Nếu thiếu dữ liệu trả về: 'Chưa đủ dữ liệu để kết luận.'\n"
        )
        
        system_instructions = f"{persona_prompt}\nHotel ID hiện tại: {extracted_hotel_id or 'chưa xác định'}.\n"
        
        user_message = (
            f"Hãy trả lời yêu cầu sau dựa trên dữ liệu database được cấp.\n"
            f"Yêu cầu của người dùng: {query_text}\n"
            f"Dữ liệu database được cung cấp:\n{grounded_context}"
        )
        
        llm = get_llm()
        messages_payload = [
            SystemMessage(content=system_instructions),
            HumanMessage(content=user_message)
        ]
        
        logger.info("Multi-Agent [RAG Agent]: Invoking LLM for draft answer...")
        try:
            llm_response = await asyncio.wait_for(
                llm.ainvoke(messages_payload),
                timeout=45.0
            )
            draft_answer = str(llm_response.content)
        except asyncio.TimeoutError:
            logger.warning("Multi-Agent [RAG Agent]: LLM timed out after 15s — using fallback.")
            draft_answer = "Chưa đủ dữ liệu để kết luận."
        
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        
        new_messages = list(messages)
        new_messages.append(AIMessage(content=draft_answer))
        
        return {
            "draft_answer": draft_answer,
            "response": draft_answer,
            "context": grounded_context,
            "messages": new_messages,
            "evidence": evidence_mapped,
            "retrieved_reviews": retrieved_mapped,
            "issue_clusters": issue_clusters,
            "competitor_data": competitor_comparisons,
            "agent_path": new_path,
            "latency": new_latency
        }
    except Exception as e:
        logger.error(f"Multi-Agent [RAG Agent] failed: {e}")
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        new_errors = add_error(state, agent_name, e)
        
        fallback_msg = "Chưa đủ dữ liệu để kết luận."
        return {
            "draft_answer": fallback_msg,
            "response": fallback_msg,
            "agent_path": new_path,
            "latency": new_latency,
            "errors": new_errors,
            "evidence": []
        }
