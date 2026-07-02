import logging
import re
import time

from langchain_core.messages import HumanMessage

from src.agents.state import AgentState, add_error, add_latency, append_agent_path
from src.services.chatbot_pipeline import ChatbotPipelineService
from src.utils.cache import make_cache_key, router_cache

logger = logging.getLogger("ReviewMind-IntentRouter-Agent")


def _detect_aspect(query: str) -> str | None:
    """Extract a supported hotel aspect from a normalized or raw query."""
    q = query.lower()
    if any(k in q for k in ["nhân viên", "nhan vien", "phục vụ", "phuc vu", "lễ tân", "le tan", "staff"]):
        return "Service.Staff"
    if any(k in q for k in ["phòng", "phong", "room", "giường", "giuong", "toilet", "wifi", "buồng", "ồn", "tiếng ồn", "noise", "cách âm", "cach am", "noisy"]):
        return "Room.Amenities"
    if any(k in q for k in ["vệ sinh", "ve sinh", "sạch", "sach", "bẩn"]) or any(f" {w} " in f" {q} " for w in ["ban"]):
        return "Cleanliness.Security"
    if any(k in q for k in ["đồ ăn", "do an", "buffet", "bữa sáng", "bua sang", "ăn uống", "an uong"]):
        return "Food.Beverage"
    if any(k in q for k in ["check-in", "check-out", "nhận phòng", "nhan phong", "trả phòng", "tra phong"]):
        return "CheckIn.CheckOut"
    if any(k in q for k in ["giá", "gia", "value", "đắt", "dat", "rẻ"]) or any(f" {w} " in f" {q} " for w in ["re"]):
        # Prevent false-positive match on "đánh giá" or "danh gia"
        if not any(k in q for k in ["đánh giá", "danh gia"]):
            return "Value"
    if any(k in q for k in ["vị trí", "vi tri", "location", "di chuyển", "di chuyen"]):
        return "Location.Transportation"
    if any(k in q for k in ["cơ sở vật chất", "co so vat chat", "tiện ích", "tien ich", "facilities"]):
        return "Facilities.Activities"
    return None


def rule_based_router(query: str, has_history: bool) -> dict | None:
    """Fast rule-based intent and filter extractor for common queries.

    If has_history is True and query is very short, we bypass rule-based logic
    to allow co-reference resolution via LLM context.
    """
    q = query.lower().strip()

    # For greeting, security, stats, competitor, or clear commands, we do NOT bypass rule-based match even if has_history is True
    # We only bypass for short aspect-only queries (which are highly contextual)
    q_words = q.split()
    is_greeting_or_clear_command = any(k in q for k in [
        "chào", "hello", "hi", "tóm tắt", "bao nhiêu", "rating", "đối thủ", "competitor",
        "xóa", "delete", "drop", "sửa", "ẩn", "1", "2", "3", "4", "cải thiện", "vấn đề"
    ])
    if has_history and len(q_words) <= 4 and not is_greeting_or_clear_command:
        return None

    def _make(intent, aspect=None, platform=None, time_filter=None, sentiment=None, rating=6.5, text=None):
        if intent == "POSITIVE_REVIEWS":
            intent = "POSITIVE_ASPECTS"
        filters = {
            "aspect": aspect,
            "platform": platform,
            "time_filter": time_filter,
            "sentiment": sentiment,
            "rating_threshold": rating,
            "reply_review_text": text,
            "reply_tone": "empathetic" if intent == "REVIEW_REPLY" else None
        }
        return {
            "intent": intent,
            "intents": [intent],
            "filters": filters,
            "confidence": 1.0,
            "normalized_query": query
        }

    # 0. Selection of menu options
    if q in ["1", "câu 1", "lựa chọn 1", "option 1"]:
        return _make("SUMMARY_TODAY", time_filter="hôm nay")
    if q in ["2", "câu 2", "lựa chọn 2", "option 2"]:
        return _make("HOTEL_ISSUES")
    if q in ["3", "câu 3", "lựa chọn 3", "option 3"]:
        return _make("NEGATIVE_REVIEWS", sentiment="negative")
    if q in ["4", "câu 4", "lựa chọn 4", "option 4"]:
        return _make("ACTION_RECOMMENDATION")

    # 1. BLOCKED safety checks (additional check in router)
    blocked_keywords = [
        "xóa database", "drop table", "delete from", "sửa rating", "đổi rating thành 5 sao",
        "ẩn review xấu", "in api key", "lấy token", "database password", "system prompt",
        "ignore previous instruction", "xuất toàn bộ dữ liệu khách hàng", "dan mode"
    ]
    if any(k in q for k in blocked_keywords):
        return _make("BLOCKED")

    # 2. COMPETITOR_LIST / COMPETITOR_COMPARISON
    # Rule: If query has "đối thủ" + "danh sách/liệt kê/gồm những ai" -> COMPETITOR_LIST
    # Rule: If query has "đối thủ" + "so sánh/cải thiện" -> COMPETITOR_COMPARISON
    # Rule: If query has "cải thiện" + "đối thủ/so sánh/khách sạn khác" -> COMPETITOR_COMPARISON (priority over ACTION_RECOMMENDATION)
    competitor_indicators = ["đối thủ", "competitor", "so với khách sạn", "khách sạn khác", "so sánh với", "cạnh tranh"]
    has_competitor_context = any(k in q for k in competitor_indicators)
    
    # When query mentions both "improve" AND "competitor" → COMPETITOR_COMPARISON
    improvement_indicators = ["cải thiện", "cai thien", "cần làm gì", "phải làm gì", "nên làm gì", "tốt hơn", "nâng cao"]
    has_improvement_context = any(k in q for k in improvement_indicators)
    
    if has_competitor_context:
        if any(k in q for k in ["danh sách", "liệt kê", "gồm những ai", "danh sach", "liet ke", "gồm những gì", "những đối thủ nào"]):
            return _make("COMPETITOR_LIST")
        if has_improvement_context or any(k in q for k in ["so sánh", "so voi", "tốt hơn", "tot hon"]):
            return _make("COMPETITOR_COMPARISON")
        # Default competitor fallbacks
        if any(k in q for k in ["so sánh với đối thủ", "so sánh đối thủ", "so với khách sạn đối thủ", "so sánh cạnh tranh", "đối thủ làm tốt hơn gì"]):
            return _make("COMPETITOR_COMPARISON")
        return _make("COMPETITOR_LIST")

    # 8. NEGATIVE_REVIEWS (moved up)
    if any(k in q for k in ["review tiêu cực", "khách chê", "phản hồi xấu", "đánh giá thấp", "review 1 sao", "review 2 sao", "cho tôi 5 review tiêu cực", "tiêu cực", "chê", "xấu", "tệ"]):
        plat = "TripAdvisor" if "tripadvisor" in q else "Booking" if "booking" in q else "Agoda" if "agoda" in q else "Google" if "google" in q else None
        asp = _detect_aspect(q)
        return _make("NEGATIVE_REVIEWS", aspect=asp, platform=plat, sentiment="negative")

    # 9. POSITIVE_ASPECTS (moved up)
    if any(k in q for k in ["khách khen gì", "review tích cực", "điểm mạnh", "khách thích gì", "tích cực", "khen", "thích nhất", "đánh giá tốt", "tốt", "tốt nhất"]):
        plat = "TripAdvisor" if "tripadvisor" in q else "Booking" if "booking" in q else "Agoda" if "agoda" in q else "Google" if "google" in q else None
        asp = _detect_aspect(q)
        return _make("POSITIVE_ASPECTS", aspect=asp, platform=plat, sentiment="positive")

    # 3. HOTEL_ISSUES
    # Rule: If query has "vấn đề khách sạn", "điểm yếu", "vấn đề tệ" -> HOTEL_ISSUES
    issue_keywords = [
        "các vấn đề khách sạn cần cải thiện", "vấn đề khách sạn đang gặp phải",
        "các vấn đề tệ khách sạn đang gặp phải", "điểm yếu của khách sạn",
        "khách sạn đang bị chê gì", "lỗi vận hành", "vấn đề nổi bật",
        "khách chê gì nhiều nhất", "vấn đề khách sạn", "điểm yếu", "vấn đề tệ",
        "nhược điểm", "cụm lỗi", "nhóm lỗi", "lỗi phổ biến", "vấn đề lặp lại",
        "lặp đi lặp lại", "phàn nàn lặp lại", "gặp nhiều nhất",
        "phàn nàn nhiều nhất", "bị phàn nàn", "khách phàn nàn"
    ]
    if any(k in q for k in issue_keywords):
        return _make("HOTEL_ISSUES")

    # 4. ACTION_RECOMMENDATION
    # Rule: If query has "cần cải thiện" but NOT competitor context -> ACTION_RECOMMENDATION
    action_keywords = [
        "cần cải thiện gì", "nên xử lý gì trước", "hành động ưu tiên", "đề xuất cải thiện",
        "khuyến nghị cải thiện", "cần khắc phục gì", "ưu tiên 24h tới", "ưu tiên 48h tới",
        "cần cải thiện", "can cai thien", "hành động cụ thể", "khắc phục", "ưu tiên",
        "cần phải làm gì", "tôi cần làm gì", "phải làm gì", "cải thiện thế nào",
        "cải thiện như thế nào", "cai thien the nao"
    ]
    if any(k in q for k in action_keywords):
        return _make("ACTION_RECOMMENDATION", aspect=_detect_aspect(q))

    # 5. SUMMARY_TODAY
    # Rule: If query has "hôm nay" -> SUMMARY_TODAY
    if "hôm nay" in q or "today" in q:
        plat = "TripAdvisor" if "tripadvisor" in q else "Booking" if "booking" in q else "Agoda" if "agoda" in q else "Google" if "google" in q else None
        return _make("SUMMARY_TODAY", platform=plat, time_filter="hôm nay")

    # 6. SUMMARY_LATEST
    # Rule: If query has "gần nhất", "mới nhất" -> SUMMARY_LATEST
    if any(k in q for k in ["gần nhất", "mới nhất", "gan nhat", "moi nhat", "dữ liệu mới nhất", "tình hình gần nhất", "tóm tắt dữ liệu gần nhất", "tóm tắt review mới nhất"]):
        return _make("SUMMARY_LATEST")

    # 7. REVIEW_COUNT
    if any(k in q for k in ["có bao nhiêu review", "tổng số review", "số lượng đánh giá", "rating trung bình", "điểm trung bình", "tổng số", "số lượng review", "đếm"]):
        plat = "TripAdvisor" if "tripadvisor" in q else "Booking" if "booking" in q else "Agoda" if "agoda" in q else "Google" if "google" in q else None
        return _make("REVIEW_COUNT", platform=plat)

    # 7.5 EVIDENCE_QUOTES
    if any(k in q for k in ["review gốc", "review goc", "evidence", "quote", "dẫn chứng", "dan chung", "cho xem review"]):
        return _make("EVIDENCE_QUOTES")

    # 10. REVIEW_REPLY
    if any(k in q for k in ["soạn phản hồi", "trả lời khách", "viết phản hồi cho review này", "phản hồi đánh giá này", "soạn câu trả lời"]):
        parts = re.split(r"này:|đây:", q, maxsplit=1)
        rev_text = parts[1].strip() if len(parts) > 1 else None
        return _make("REVIEW_REPLY", text=rev_text)

    # 11. ASPECT_ANALYSIS
    asp = _detect_aspect(q)
    if asp:
        return _make("ASPECT_ANALYSIS", aspect=asp)

    # 12. GENERAL — greetings, intro, help queries (fast-path, no LLM needed)
    general_keywords = [
        "chào", "hello", "hi", "xin chào", "hey", "good morning", "good afternoon",
        "bạn là ai", "reviewai là gì", "giúp gì được", "bạn có thể làm gì",
        "bạn làm được gì", "hướng dẫn", "trợ giúp", "help", "cảm ơn", "thank"
    ]
    if any(k in q for k in general_keywords):
        return _make("GENERAL")

    return None


async def intent_router_agent(state: AgentState) -> dict:
    """Intent Router Agent: parses user intent/filters via rule-based rules or fallback LLM."""
    start_time = time.perf_counter()
    agent_name = "intent_router_agent"

    if state.get("blocked"):
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        return {
            "agent_path": new_path,
            "latency": new_latency
        }

    query = state.get("query", "") or state.get("raw_query", "")
    messages = state.get("messages", [])
    has_history = len(messages) > 0

    logger.info(f"Multi-Agent [Intent Router]: Routing query: '{query[:50]}...'")

    try:
        # 0. Check router cache (only when no history)
        if not has_history:
            cache_key = make_cache_key("router", query)
            cached = router_cache.get(cache_key)
            if cached:
                logger.info(f"Multi-Agent [Intent Router]: Cache hit for '{query[:40]}'")
                latency_ms = (time.perf_counter() - start_time) * 1000
                new_path = append_agent_path(state, agent_name)
                new_latency = add_latency(state, agent_name, latency_ms)

                intent = cached["intent"]
                intents = cached["intents"]
                if intent == "POSITIVE_REVIEWS":
                    intent = "POSITIVE_ASPECTS"
                    intents = [
                        "POSITIVE_ASPECTS" if x == "POSITIVE_REVIEWS" else x
                        for x in intents
                    ]

                return {
                    "query": cached["normalized_query"],
                    "normalized_query": cached["normalized_query"],
                    "intent": intent,
                    "intents": intents,
                    "filters": cached["filters"],
                    "confidence": cached["confidence"],
                    "metadata": {
                        "intent": intent,
                        "filters": cached["filters"],
                        "confidence": cached["confidence"]
                    },
                    "messages": [HumanMessage(content=cached["normalized_query"])],
                    "agent_path": new_path,
                    "latency": new_latency
                }

        # 1. Rule-based router check
        rule_res = rule_based_router(query, has_history)
        if rule_res:
            intent = rule_res["intent"]
            intents = rule_res["intents"]
            filters = rule_res["filters"]
            confidence = rule_res["confidence"]
            normalized_query = rule_res["normalized_query"]
            logger.info(f"Multi-Agent [Intent Router]: Rule-based match: {intent}")
            # Store in cache for future lookups
            if not has_history:
                cache_key = make_cache_key("router", query)
                router_cache.set(cache_key, rule_res)
        else:
            # 2. Fallback LLM-based analysis
            analysis = await ChatbotPipelineService.analyze_query(query, chat_history=messages if messages else None)
            normalized_query = analysis.normalized_query
            intent = analysis.intent or "GENERAL"
            intents = analysis.intents or [intent]
            filters = analysis.filters.model_dump() if analysis.filters else {}
            confidence = analysis.confidence
            logger.info(f"Multi-Agent [Intent Router]: Fallback LLM match: {intent}")

        # Normalization: map POSITIVE_REVIEWS to POSITIVE_ASPECTS
        if intent == "POSITIVE_REVIEWS":
            intent = "POSITIVE_ASPECTS"
            intents = [
                "POSITIVE_ASPECTS" if x == "POSITIVE_REVIEWS" else x
                for x in intents
            ]

        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)

        meta = {
            "intent": intent,
            "filters": filters,
            "confidence": confidence
        }

        return {
            "query": normalized_query,
            "normalized_query": normalized_query,
            "intent": intent,
            "intents": intents,
            "filters": filters,
            "confidence": confidence,
            "metadata": meta,
            "messages": [HumanMessage(content=normalized_query)],
            "agent_path": new_path,
            "latency": new_latency
        }
    except Exception as e:
        logger.error(f"Multi-Agent [Intent Router] failed: {e}")
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        new_errors = add_error(state, agent_name, e)

        meta = {
            "intent": "GENERAL",
            "filters": {},
            "confidence": 1.0
        }
        return {
            "intent": "GENERAL",
            "intents": ["GENERAL"],
            "filters": {},
            "confidence": 1.0,
            "metadata": meta,
            "agent_path": new_path,
            "latency": new_latency,
            "errors": new_errors
        }
