import asyncio
import logging
import time

from src.agents.state import AgentState, add_error, add_latency, append_agent_path
from src.services.llm import get_llm

logger = logging.getLogger("ReviewMind-Formatter-Agent")

# Intents whose data_analyst/rag response is already well-formatted
_FAST_PATH_INTENTS = {
    "REVIEW_COUNT",
    "SUMMARY_TODAY",
    "SUMMARY_LATEST",
    "EVIDENCE_QUOTES",
    "COMPETITOR_LIST",
}

# Extended greeting keywords
_GREETING_KEYWORDS = [
    "chào", "hello", "hi", "xin chào", "hey", "good morning", "good afternoon",
    "bạn là ai", "reviewai là gì", "giúp gì được", "bạn có thể làm gì"
]

# LLM timeout for formatter (seconds)
_LLM_TIMEOUT = 25.0


async def formatter_agent(state: AgentState) -> dict:
    """Formatter Agent: standardizes output layout and presentation tone based on intent.

    Fast-path optimizations:
    - REVIEW_COUNT / SUMMARY_TODAY / EVIDENCE_QUOTES: return response as-is (no LLM call)
    - GENERAL greeting: return template (no LLM/DB call)
    - Other intents: LLM formatting with 8s timeout
    """
    start_time = time.perf_counter()
    agent_name = "formatter_agent"

    response = state.get("response") or state.get("final_answer") or ""
    intent = state.get("intent", "GENERAL")
    query = state.get("query", "") or state.get("raw_query", "")
    messages = state.get("messages", [])
    blocked = state.get("blocked", False)

    logger.info(f"Multi-Agent [Formatter] Entry: intent={intent}, query='{query}', response='{response}'")

    q_lower = query.lower().strip()

    # ── Fast-path 1: GENERAL greeting → template, no LLM/DB ─────────────
    if intent == "GENERAL" and any(greet in q_lower for greet in _GREETING_KEYWORDS):
        welcome_msg = (
            "Tôi là trợ lý ReviewAI, có thể giúp anh/chị quản lý tóm tắt review, tìm phàn nàn, phân tích khía cạnh và đề xuất hành động.\n\n"
            "Anh/chị có thể tham khảo một số câu hỏi mẫu dưới đây để tôi hỗ trợ phân tích:\n"
            "1. Tóm tắt nhanh hôm nay\n"
            "2. Khách chê gì nhiều nhất?\n"
            "3. Cho tôi 5 review tiêu cực cần xử lý"
        )
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)

        if messages:
            messages[-1].content = welcome_msg

        return {
            "response": welcome_msg,
            "final_answer": welcome_msg,
            "messages": messages,
            "agent_path": new_path,
            "latency": new_latency
        }

    # ── Fallback for other GENERAL queries (e.g. Dữ liệu này có đáng tin không?) ──
    if intent == "GENERAL" and not response:
        from langchain_core.messages import SystemMessage, HumanMessage
        try:
            llm = get_llm()
            hotel_id = state.get("hotel_id")
            context = state.get("context", "")
            hotel_info_str = ""
            
            if context and "Hotel Name" in context:
                hotel_info_str = f"\nTHÔNG TIN KHÁCH SẠN BẠN ĐANG HỖ TRỢ:\n{context}\n"
            elif hotel_id:
                from src.services.db_service import DBService
                hotel_info = DBService.get_hotel_info(hotel_id)
                if hotel_info:
                    hotel_info_str = (
                        f"\nTHÔNG TIN KHÁCH SẠN BẠN ĐANG HỖ TRỢ:\n"
                        f"- Tên khách sạn: {hotel_info.get('name', 'N/A')}\n"
                        f"- Địa chỉ: {hotel_info.get('address', 'N/A')}, {hotel_info.get('city', 'N/A')}\n"
                        f"- Hạng sao: {hotel_info.get('star_rating', 'N/A')} sao\n"
                        f"- Mô tả: {hotel_info.get('description', 'N/A')}\n"
                    )
            
            persona_prompt = (
                "Bạn là ReviewAI, trợ lý phân tích dữ liệu và tư vấn vận hành cấp cao dành riêng cho QUẢN LÝ KHÁCH SẠN.\n"
                f"Hãy sử dụng thông tin khách sạn dưới đây để trả lời các câu hỏi về tên khách sạn hoặc thông tin cơ bản về khách sạn nếu người dùng hỏi. {hotel_info_str}\n"
                "Hãy trả lời câu hỏi giao tiếp hoặc câu hỏi chung của người dùng một cách ngắn gọn, chuyên nghiệp và thân thiện.\n"
                "Tuyệt đối KHÔNG chào hỏi xã giao kiểu 'Kính chào Quý khách'. Trả lời bằng tiếng Việt."
            )
            llm_response = await asyncio.wait_for(
                llm.ainvoke([SystemMessage(content=persona_prompt), HumanMessage(content=query)]),
                timeout=15.0
            )
            response = str(llm_response.content).strip()
        except Exception as e:
            logger.warning(f"Failed to generate answer for GENERAL query: {e}")
            response = "Tôi là trợ lý ReviewAI, tôi chưa thể trả lời câu hỏi này. Hãy thử hỏi về các phàn nàn hoặc tóm tắt review của khách sạn."

    # ── Fast exit: blocked / empty / fallback ────────────────────────────
    if blocked or not response or response in (
        "Chưa đủ dữ liệu để kết luận.",
        "Khoảng thời gian này chưa có review mới."
    ):
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        return {
            "response": response,
            "final_answer": response,
            "agent_path": new_path,
            "latency": new_latency
        }


    # ── Fast-path 2: REVIEW_COUNT / SUMMARY_TODAY / EVIDENCE_QUOTES ──────
    # These intents already produce clean output from data_analyst / rag_agent
    if intent in _FAST_PATH_INTENTS:
        logger.info(f"Multi-Agent [Formatter]: Fast-path for {intent} — skipping LLM formatting.")
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)

        if messages:
            messages[-1].content = response

        return {
            "response": response,
            "final_answer": response,
            "messages": messages,
            "agent_path": new_path,
            "latency": new_latency
        }

    # ── LLM formatting path (NEGATIVE_REVIEWS, ASPECT_ANALYSIS, REVIEW_REPLY, etc.) ──
    logger.info("Multi-Agent [Formatter]: Formatting response via LLM...")

    try:
        llm = get_llm(model_name="gpt-4o-mini", temperature=0.0)

        formatting_rules = (
            "Nhiệm vụ của bạn là rà soát và định dạng lại văn bản phản hồi dưới đây theo đúng cấu trúc tiêu chuẩn bằng tiếng Việt.\n"
            "Hãy đảm bảo giữ nguyên nội dung gốc, các con số, ID review, tên khách và dẫn chứng trích dẫn. Tuyệt đối không bịa thêm bất kỳ số liệu nào.\n\n"
            "QUY TẮC PHÙ HỢP INTENT:\n"
            "1. HOTEL_ISSUES:\n"
            "   - Bắt đầu chính xác bằng câu: 'Dựa trên dữ liệu review của khách sạn hiện tại, các vấn đề cần ưu tiên cải thiện là:'\n"
            "   - Liệt kê các vấn đề theo định dạng:\n"
            "     [Số thứ tự]. [Tên vấn đề]\n"
            "     - Mức độ: Cao/Trung bình/Thấp\n"
            "     - Vì sao quan trọng: [Giải thích ngắn gọn lý do vì sao ảnh hưởng đến vận hành]\n"
            "     - Bằng chứng: [ID | Platform | Rating | Ngày] \"quote thật...\"\n"
            "     - Hành động đề xuất:\n"
            "       + [Hành động 1]\n"
            "       + [Hành động 2]\n"
            "     - Bộ phận phụ trách: [Bộ phận phụ trách]\n"
            "   - Kết thúc câu trả lời bằng đề xuất ưu tiên định dạng: 'Đề xuất ưu tiên 24-48h tới: [Hành động khẩn cấp]'\n"
            "2. ACTION_RECOMMENDATION:\n"
            "   - Tập trung vào các hành động đề xuất ưu tiên, lập danh sách hành động kèm mức độ khẩn cấp (24h/48h) và bộ phận chịu trách nhiệm tương ứng.\n"
            "3. NEGATIVE_REVIEWS:\n"
            "   - Bắt đầu chính xác bằng câu: 'Trong dữ liệu hiện có, các phản hồi tiêu cực nổi bật là...'\n"
            "   - Liệt kê tối đa 5 review tiêu cực. Mỗi review ghi rõ platform, rating, ngày (nếu có).\n"
            "   - Trích dẫn quote ngắn và gợi ý hành động ngắn gọn cho bộ phận vận hành.\n"
            "4. ASPECT_ANALYSIS:\n"
            "   - Tóm tắt ngắn gọn khía cạnh được hỏi.\n"
            "   - Liệt kê điểm tích cực và tiêu cực tách biệt.\n"
            "   - Trích dẫn evidence quote thực tế.\n"
            "   - Đề xuất hành động cải thiện cụ thể.\n"
            "5. REVIEW_REPLY:\n"
            "   - Đây là trường hợp duy nhất được phép dùng tone giọng lịch sự để trả lời khách hàng (Public Relations tone).\n"
            "   - Tuyệt đối không hứa hẹn bồi thường, voucher, hoàn tiền, tặng quà.\n\n"
            f"Intent: {intent}\n"
            f"Văn bản gốc cần định dạng:\n{response}\n\n"
            "Văn bản sau khi định dạng (Markdown):"
        )

        # LLM call with timeout protection
        res = await asyncio.wait_for(
            llm.ainvoke(formatting_rules),
            timeout=_LLM_TIMEOUT
        )
        formatted_response = str(res.content).strip()

        # Verify that final_answer is not empty
        if not formatted_response:
            formatted_response = response

        if messages:
            messages[-1].content = formatted_response

        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)

        return {
            "response": formatted_response,
            "final_answer": formatted_response,
            "messages": messages,
            "agent_path": new_path,
            "latency": new_latency
        }
    except TimeoutError:
        logger.warning(f"Multi-Agent [Formatter] LLM timed out after {_LLM_TIMEOUT}s — using raw response as fallback.")
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)

        return {
            "response": response,
            "final_answer": response,
            "agent_path": new_path,
            "latency": new_latency
        }
    except Exception as e:
        logger.error(f"Multi-Agent [Formatter] failed: {e}")
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        new_errors = add_error(state, agent_name, e)

        return {
            "response": response,
            "final_answer": response,
            "agent_path": new_path,
            "latency": new_latency,
            "errors": new_errors
        }
