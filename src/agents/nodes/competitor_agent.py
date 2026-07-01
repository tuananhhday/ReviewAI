import time
import logging
import asyncio
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from src.agents.state import AgentState, append_agent_path, add_latency, add_error
from src.services.db_service import DBService
from src.services.llm import get_llm

logger = logging.getLogger("ReviewMind-Competitor-Agent")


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
        competitor_list = DBService.get_hotel_competitors(hotel_id)
        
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
            comp_data = DBService.query_data(hotel_id, "COMPETITOR_COMPARISON", filters)
            comp_scores = comp_data.get("competitor_comparisons", [])
        except Exception as e:
            logger.warning(f"Failed to fetch competitor comparison details: {e}")
            
        context_parts = [
            "### KHÁCH SẠN ĐỐI THỦ CỦA CHÚNG TA:"
        ]
        for comp in competitor_list:
            context_parts.append(f"- ID: {comp['id']} | Tên: {comp['name']}")
            
        if comp_scores:
            context_parts.append("\n### THÔNG SỐ SO SÁNH ĐIỂM SỐ RATING:")
            for comp in comp_scores:
                score_str = f"{comp.get('competitor_score')}" if comp.get("competitor_score") is not None else "Chưa có dữ liệu"
                gap_str = f"{comp.get('score_gap'):+.2f}" if comp.get("score_gap") is not None else "N/A"
                context_parts.append(
                    f"  - Đối thủ: {comp.get('competitor_name')} "
                    f"| Điểm của chúng ta: {comp.get('hotel_score')} "
                    f"| Điểm đối thủ: {score_str} "
                    f"| Chênh lệch: {gap_str}"
                )
        else:
            context_parts.append("\n(Chưa có bảng so sánh rating được tính toán sẵn cho các đối thủ này).")

        grounded_context = "\n".join(context_parts)
        
        # Call LLM to summarize comparisons
        llm = get_llm()
        persona_prompt = (
            "Bạn là ReviewAI, trợ lý phân tích dữ liệu và tư vấn vận hành cấp cao dành riêng cho QUẢN LÝ KHÁCH SẠN.\n"
            "Hãy tổng hợp và so sánh tình hình của khách sạn chúng ta với đối thủ cạnh tranh dựa trên dữ liệu được cung cấp.\n\n"
            "QUY TẮC:\n"
            "1. Tuyệt đối KHÔNG chào hỏi kiểu 'Kính chào Quý khách'.\n"
            "2. Chỉ ra điểm mạnh, điểm yếu so với đối thủ và khuyến nghị hành động cải thiện cụ thể.\n"
            "3. Giữ nguyên số liệu thật, không tự ý bịa đặt tên đối thủ hoặc thông số rating.\n"
        )
        
        user_msg = (
            f"Dữ liệu được cung cấp:\n{grounded_context}\n\n"
            "Hãy soạn thảo báo cáo so sánh cạnh tranh chi tiết với đối thủ và các đề xuất cải thiện để nâng cao năng lực cạnh tranh."
        )
        
        messages_payload = [
            SystemMessage(content=persona_prompt),
            HumanMessage(content=user_msg)
        ]
        
        try:
            llm_response = await asyncio.wait_for(
                llm.ainvoke(messages_payload),
                timeout=12.0
            )
            ans = str(llm_response.content)
        except asyncio.TimeoutError:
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
