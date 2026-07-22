import time
import logging
from langchain_core.messages import ToolMessage, HumanMessage
from src.agents.state import AgentState, append_agent_path, add_latency, add_error
from src.services.db_service import DBService
from src.services.llm import get_llm

logger = logging.getLogger("ReviewMind-Memory-Agent")


async def memory_agent(state: AgentState) -> dict:
    """Memory Agent (Save): Summarizes conversation history if too long, and saves session history to PostgreSQL."""
    start_time = time.perf_counter()
    agent_name = "memory_agent"
    
    messages = state.get("messages", [])
    summary = state.get("summary", "")
    session_id = state.get("session_id")
    hotel_id = state.get("hotel_id")
    previous_context = state.get("context", "")
    
    try:
        # 1. Summarization if history gets long (more than 16 messages / 8 turns)
        if len(messages) > 16:
            logger.info(f"Multi-Agent [Memory Save]: Summarizing history turns (count={len(messages)})...")
            to_summarize = messages[:-2]
            kept_messages = messages[-2:]
            
            history_str = ""
            for msg in to_summarize:
                if isinstance(msg, ToolMessage) or getattr(msg, "type", None) == "tool":
                    role = f"Tool ({getattr(msg, 'name', 'unnamed')})"
                elif isinstance(msg, HumanMessage) or getattr(msg, "type", None) == "human":
                    role = "User"
                else:
                    role = "Assistant"
                content_str = str(msg.content)[:300]
                history_str += f"{role}: {content_str}\n"
                
            try:
                llm = get_llm(model_name="gpt-4o-mini", temperature=0.0)
                prompt = (
                    "Bạn là trợ lý tóm tắt cuộc hội thoại trong hệ thống ReviewAI.\n"
                    "Hãy viết một bản tóm tắt ngắn gọn (dưới 150 từ) về các điểm chính trong cuộc hội thoại dưới đây, "
                    "kết hợp với bản tóm tắt cũ nếu có.\n\n"
                    f"Tóm tắt cũ: {summary}\n\n"
                    f"Lịch sử hội thoại mới:\n{history_str}\n"
                    "Tóm tắt mới:"
                )
                res = await llm.ainvoke(prompt)
                summary = str(res.content).strip()
                # Prune message history
                messages = [None] + kept_messages
            except Exception as e:
                logger.warning(f"Summarization in memory save failed: {e}")
                
        # 2. Save history to PostgreSQL DB
        if session_id:
            try:
                DBService.save_chat_history(session_id, hotel_id, messages, summary, previous_context)
                logger.info("Multi-Agent [Memory Save]: Chat history saved to database successfully.")
            except Exception as e:
                logger.warning(f"Failed to save chat history to database: {e}")
                
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        
        return {
            "summary": summary,
            "messages": messages,
            "conversation_history": messages,
            "previous_context": previous_context,
            "agent_path": new_path,
            "latency": new_latency
        }
    except Exception as e:
        logger.error(f"Multi-Agent [Memory Save] failed: {e}")
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        new_errors = add_error(state, agent_name, e)
        
        return {
            "agent_path": new_path,
            "latency": new_latency,
            "errors": new_errors
        }
