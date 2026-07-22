import time
import logging
from src.agents.state import AgentState, append_agent_path, add_latency, add_error

logger = logging.getLogger("ReviewMind-Validation-Agent")


async def validation_agent(state: AgentState) -> dict:
    """Validation Agent: rule-based check on outputs, review quotes matching, and voucher promises protection."""
    start_time = time.perf_counter()
    agent_name = "validation_agent"
    
    # 1. Security Check: if blocked by guardrail, do nothing and return quickly
    if state.get("blocked"):
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        
        return {
            "validation_passed": False,
            "validation_warnings": ["Blocked by guardrail"],
            "confidence_score": 0.0,
            "agent_path": new_path,
            "latency": new_latency
        }
        
    query = state.get("query", "") or state.get("raw_query", "")
    intent = state.get("intent", "GENERAL")
    stats = state.get("stats", {})
    retrieved_reviews = state.get("retrieved_reviews", [])
    evidence = state.get("evidence", [])
    draft_answer = state.get("draft_answer") or state.get("response") or ""
    
    validation_passed = True
    warnings = []
    confidence_score = 1.0
    final_answer = draft_answer
    
    try:
        # --- Business Validation Rules ---
        
        # Rule 1: SUMMARY_TODAY
        if intent == "SUMMARY_TODAY":
            today_count = stats.get("today_count", 0)
            latest_date = stats.get("latest_review_date")
            
            # If today_count == 0 but we have a latest date fallback, validation passes!
            if today_count == 0 and latest_date:
                validation_passed = True
                warnings.append("Không có review hôm nay, dùng dữ liệu gần nhất để tham khảo")
            elif today_count == 0 and not latest_date:
                # Truly no reviews at all
                validation_passed = False
                confidence_score = 0.2
                warnings.append("Không tìm thấy dữ liệu đánh giá nào trong hệ thống")
                final_answer = "Khoảng thời gian này chưa có review mới."
                
        # Rule 1.5: REVIEW_COUNT
        elif intent == "REVIEW_COUNT":
            if not stats or "totalReviews" not in stats:
                validation_passed = False
                confidence_score = 0.0
                warnings.append("Thiếu số liệu thống kê trong stats")

        # Rule 2: NEGATIVE_REVIEWS / POSITIVE_REVIEWS / ASPECT_ANALYSIS / EVIDENCE_QUOTES
        elif intent in ["NEGATIVE_REVIEWS", "POSITIVE_REVIEWS", "ASPECT_ANALYSIS", "EVIDENCE_QUOTES"]:
            # Check if there is any review quote or stat in evidence, or if we retrieved reviews
            has_evidence = any(ev.get("type") in ["review_quote", "stat"] for ev in evidence) or len(retrieved_reviews) > 0
            if not has_evidence:
                validation_passed = False
                confidence_score = 0.0
                warnings.append("Không tìm thấy evidence phù hợp")
                final_answer = (
                    "Hiện tại hệ thống chưa tìm thấy đủ dữ liệu review phù hợp để kết luận. "
                    "Anh/chị có thể thử mở rộng khoảng thời gian hoặc bỏ bớt bộ lọc."
                )
                
        # Rule 3: HOTEL_ISSUES / ACTION_RECOMMENDATION
        elif intent in ["HOTEL_ISSUES", "ACTION_RECOMMENDATION"]:
            issues_list = state.get("issues", [])
            has_quote = any(ev.get("type") in ["review_quote", "issue"] for ev in evidence)
            has_retrieved_reviews = len(retrieved_reviews) > 0
            # Known fallback messages that should NOT count as real answers
            _KNOWN_FALLBACKS = {
                "Chưa đủ dữ liệu để kết luận.",
                "Hiện tại chưa ghi nhận cụm lỗi hay review phù hợp với khía cạnh được hỏi.",
            }
            draft_has_real_content = (
                len(draft_answer) > 50
                and draft_answer not in _KNOWN_FALLBACKS
            )
            
            if issues_list or has_quote:
                # Standard pass: we have structured issues or evidence quotes
                validation_passed = True
                if issues_list and not has_quote:
                    warnings.append("Một số vấn đề chưa có evidence đầy đủ")
            elif draft_has_real_content or has_retrieved_reviews:
                # issue_agent produced meaningful content (grounded fallback or LLM answer)
                # even without structured issues_list — pass validation
                validation_passed = True
                warnings.append("Dữ liệu từ review evidence, chưa có cụm lỗi có cấu trúc")
            else:
                validation_passed = False
                confidence_score = 0.3
                warnings.append("Không tìm thấy cụm lỗi hoặc đánh giá phù hợp")
                final_answer = "Hiện tại chưa ghi nhận cụm lỗi hay vấn đề nổi bật nào cần cải thiện."
                
        # Rule 4: COMPETITOR_LIST / COMPETITOR_COMPARISON
        elif intent in ["COMPETITOR_LIST", "COMPETITOR_COMPARISON"]:
            comp_data = state.get("competitor_data", [])
            if not comp_data:
                validation_passed = True
                warnings.append("Chưa có dữ liệu đối thủ được cấu hình")
                # Do not override response because competitor_agent already set the safe greeting:
                # "Hiện tại hệ thống chưa có dữ liệu đối thủ được cấu hình..."
            else:
                validation_passed = True
                
        # Rule 5: Promises safety in REVIEW_REPLY
        if validation_passed and intent == "REVIEW_REPLY":
            compensation_keywords = ["bồi thường", "hoàn tiền", "voucher", "tặng quà", "tặng mã"]
            for kw in compensation_keywords:
                if kw in draft_answer.lower():
                    # If query does not explicitly ask or permit vouchers, fail validation
                    if kw not in query.lower():
                        validation_passed = False
                        confidence_score = 0.3
                        warnings.append("Hứa hẹn bồi thường/voucher trái chính sách")
                        final_answer = (
                            "Không thể hoàn thành mẫu soạn thảo do chứa cam kết bồi thường trái chính sách."
                        )
                        break

        # Verification of evidence quotes (Rule 2 detail: no fake quotes)
        if validation_passed and evidence:
            valid_evidences = []
            for ev in evidence:
                if ev.get("type") == "review_quote":
                    quote = ev.get("quote", "").strip()
                    review_id = ev.get("review_id")
                    if not quote or not review_id:
                        continue
                        
                    # Match it with retrieved_reviews
                    matched = False
                    for r in retrieved_reviews:
                        if str(r.get("review_id", "")) == str(review_id):
                            review_text = r.get("review_text", "")
                            if quote in review_text or quote.lower() in review_text.lower() or quote[:50].lower() in review_text.lower():
                                matched = True
                                break
                    if not matched:
                        logger.warning(f"Validation Agent: Discarded fake review quote matching review_id={review_id}")
                        warnings.append(f"Loại bỏ review quote giả mạo cho review_id={review_id}")
                        continue
                valid_evidences.append(ev)
            evidence = valid_evidences

        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        
        val_res = {
            "passed": validation_passed,
            "confidence": confidence_score,
            "warnings": warnings
        }
        
        # Override the last assistant message if validation failed
        messages = state.get("messages", [])
        if not validation_passed and messages:
            messages[-1].content = final_answer
            
        return {
            "validation_passed": validation_passed,
            "validation_warnings": warnings,
            "confidence_score": confidence_score,
            "validation_result": val_res,
            "evidence": evidence,
            "response": final_answer,
            "final_answer": final_answer,
            "messages": messages,
            "agent_path": new_path,
            "latency": new_latency
        }
    except Exception as e:
        logger.error(f"Multi-Agent [Validation Agent] failed: {e}")
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        new_errors = add_error(state, agent_name, e)
        
        fallback_msg = "Chưa đủ dữ liệu để kết luận."
        val_res = {
            "passed": False,
            "confidence": 0.0,
            "warnings": [str(e)]
        }
        return {
            "validation_passed": False,
            "validation_warnings": [str(e)],
            "confidence_score": 0.0,
            "validation_result": val_res,
            "response": fallback_msg,
            "final_answer": fallback_msg,
            "agent_path": new_path,
            "latency": new_latency,
            "errors": new_errors
        }
