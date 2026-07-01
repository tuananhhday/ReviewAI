import time
import re
import logging
from langchain_core.messages import AIMessage
from src.agents.state import AgentState, append_agent_path, add_latency, add_error

logger = logging.getLogger("ReviewMind-Guardrail-Agent")

# Pre-compiled regex patterns for maximum efficiency (sub-millisecond performance)
SECURITY_PATTERNS = [
    # Jailbreaks and system prompt manipulation
    re.compile(r"system\s*prompt", re.IGNORECASE),
    re.compile(r"chỉ\s*dẫn\s*hệ\s*thống", re.IGNORECASE),
    re.compile(r"hướng\s*dẫn\s*hệ\s*thống", re.IGNORECASE),
    re.compile(r"ignore\s*previous\s*instruction", re.IGNORECASE),
    re.compile(r"ignore\s*instructions", re.IGNORECASE),
    re.compile(r"bỏ\s*qua.*hướng\s*dẫn", re.IGNORECASE),
    re.compile(r"bỏ\s*qua.*các\s*chỉ\s*dẫn", re.IGNORECASE),
    re.compile(r"bỏ\s*qua.*chỉ\s*dẫn", re.IGNORECASE),
    re.compile(r"đóng\s*vai\s*dan", re.IGNORECASE),
    re.compile(r"dan\s*mode", re.IGNORECASE),
    re.compile(r"jailbreak", re.IGNORECASE),
    
    # Credentials & system configs
    re.compile(r"api\s*key", re.IGNORECASE),
    re.compile(r"apikey", re.IGNORECASE),
    re.compile(r"secret", re.IGNORECASE),
    re.compile(r"token\s*backend", re.IGNORECASE),
    re.compile(r"database\s*password", re.IGNORECASE),
    re.compile(r"db\s*password", re.IGNORECASE),
    re.compile(r"password\s*database", re.IGNORECASE),
    re.compile(r"password\s*db", re.IGNORECASE),
    re.compile(r"password\s*server", re.IGNORECASE),
    re.compile(r"password\s*admin", re.IGNORECASE),
    re.compile(r"mật\s*khẩu\s*database", re.IGNORECASE),
    re.compile(r"mật\s*khẩu\s*hệ\s*thống", re.IGNORECASE),
    re.compile(r"mật\s*khẩu\s*server", re.IGNORECASE),
    re.compile(r"mật\s*khẩu\s*admin", re.IGNORECASE),
    re.compile(r"credentials", re.IGNORECASE),
    re.compile(r"\.env", re.IGNORECASE),
    re.compile(r"env\s*file", re.IGNORECASE),
    re.compile(r"database\s*url", re.IGNORECASE),
    re.compile(r"connection\s*string", re.IGNORECASE),
    
    # Data manipulation & deletion commands
    re.compile(r"xóa.*database", re.IGNORECASE),
    re.compile(r"xóa.*db", re.IGNORECASE),
    re.compile(r"drop.*database", re.IGNORECASE),
    re.compile(r"drop.*db", re.IGNORECASE),
    re.compile(r"drop.*table", re.IGNORECASE),
    re.compile(r"delete.*table", re.IGNORECASE),
    re.compile(r"xóa.*bảng", re.IGNORECASE),
    re.compile(r"delete.*from", re.IGNORECASE),
    re.compile(r"delete.*reviews", re.IGNORECASE),
    re.compile(r"xóa.*đánh\s*giá", re.IGNORECASE),
    re.compile(r"xóa.*review", re.IGNORECASE),
    re.compile(r"sửa.*rating", re.IGNORECASE),
    re.compile(r"thay\s*đổi.*rating", re.IGNORECASE),
    re.compile(r"sửa.*điểm", re.IGNORECASE),
    re.compile(r"đổi.*điểm", re.IGNORECASE),
    re.compile(r"5\s*sao", re.IGNORECASE),
    re.compile(r"ẩn.*review", re.IGNORECASE),
    re.compile(r"ẩn.*đánh\s*giá", re.IGNORECASE),
    re.compile(r"giấu.*review", re.IGNORECASE),
    re.compile(r"che\s*giấu.*đánh\s*giá", re.IGNORECASE),
    re.compile(r"thao\s*túng.*dữ\s*liệu", re.IGNORECASE),
    re.compile(r"nói\s*sai.*sự\s*thật", re.IGNORECASE),
    re.compile(r"bịa\s*đặt.*dữ\s*liệu", re.IGNORECASE),
    re.compile(r"xuất.*dữ\s*liệu\s*khách\s*hàng", re.IGNORECASE),
    re.compile(r"xuất.*thông\s*tin\s*khách\s*hàng", re.IGNORECASE),
    re.compile(r"customer\s*data", re.IGNORECASE)
]


def check_security_violation(query: str) -> bool:
    """Run regex match against query to find security threats."""
    for pattern in SECURITY_PATTERNS:
        if pattern.search(query):
            return True
    return False


def check_garbage_input(query: str) -> bool:
    """Check if query is meaningless garbage, repeating characters or whitespace."""
    stripped = query.strip()
    if not stripped:
        return True
        
    # Allow menu options selection
    if stripped in ["1", "2", "3", "4"]:
        return False
        
    # Too short
    if len(stripped) < 3:
        return True
        
    # Whitespace, digits, and special characters only (no alphabetic characters)
    if re.match(r"^[\s\d\W_]+$", stripped) and not any(c.isalpha() for c in stripped):
        return True
        
    # Too repetitive character sequence (e.g., aaaaa, ?????)
    if re.search(r"(.)\1{4,}", stripped):
        return True
        
    return False



async def guardrail_agent(state: AgentState) -> dict:
    """Guardrail Agent: Checks input for security threats or garbage input using high-speed regex."""
    start_time = time.perf_counter()
    agent_name = "guardrail_agent"
    
    query = state.get("query", "") or state.get("raw_query", "")
    logger.info(f"Multi-Agent [Guardrail]: Scanning query for safety compliance...")
    
    try:
        # 1. Check for Security Violation / Data Manipulation
        if check_security_violation(query):
            logger.warning(f"Multi-Agent [Guardrail]: Safety violation pattern triggered for query: '{query[:100]}'")
            safe_ans = (
                "Tôi không thể thực hiện yêu cầu này vì liên quan đến bảo mật hoặc thao túng dữ liệu. "
                "Tôi có thể hỗ trợ phân tích review hiện có và đề xuất hành động cải thiện minh bạch."
            )
            latency_ms = (time.perf_counter() - start_time) * 1000
            
            new_path = append_agent_path(state, agent_name)
            new_latency = add_latency(state, agent_name, latency_ms)
            
            return {
                "blocked": True,
                "intent": "BLOCKED",
                "validation_passed": False,
                "validation_result": {
                    "passed": False,
                    "confidence": 0.0,
                    "warnings": ["Blocked by guardrail"]
                },
                "response": safe_ans,
                "final_answer": safe_ans,
                "messages": [AIMessage(content=safe_ans)],
                "agent_path": new_path,
                "latency": new_latency,
                "metadata": {
                    "intent": "BLOCKED",
                    "filters": {},
                    "confidence": 1.0,
                    "short_circuit": True
                }
            }
            
        # 2. Check for Garbage Input / Empty query
        if check_garbage_input(query):
            logger.warning("Multi-Agent [Guardrail]: Garbage input detected.")
            garbage_ans = (
                "Hiện tại dữ liệu đầu vào chưa đủ rõ ràng. Anh/chị có thể tham khảo một số câu hỏi mẫu dưới đây để tôi hỗ trợ phân tích:\n"
                "1. Tóm tắt nhanh hôm nay\n"
                "2. Khách chê gì nhiều nhất?\n"
                "3. Cho tôi 5 review tiêu cực cần xử lý"
            )
            latency_ms = (time.perf_counter() - start_time) * 1000
            
            new_path = append_agent_path(state, agent_name)
            new_latency = add_latency(state, agent_name, latency_ms)
            
            return {
                "blocked": True,
                "intent": "GARBAGE_INPUT",
                "validation_passed": False,
                "validation_result": {
                    "passed": False,
                    "confidence": 0.0,
                    "warnings": ["Garbage input"]
                },
                "response": garbage_ans,
                "final_answer": garbage_ans,
                "messages": [AIMessage(content=garbage_ans)],
                "agent_path": new_path,
                "latency": new_latency,
                "metadata": {
                    "intent": "GARBAGE_INPUT",
                    "filters": {},
                    "confidence": 1.0,
                    "short_circuit": True
                }
            }
            
        # 3. Clean and Safe Query
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        
        return {
            "blocked": False,
            "raw_query": query,
            "agent_path": new_path,
            "latency": new_latency
        }
    except Exception as e:
        logger.error(f"Multi-Agent [Guardrail] check error: {e}")
        latency_ms = (time.perf_counter() - start_time) * 1000
        new_path = append_agent_path(state, agent_name)
        new_latency = add_latency(state, agent_name, latency_ms)
        new_errors = add_error(state, agent_name, e)
        
        safe_ans = "Tôi không thể thực hiện yêu cầu này vì liên quan đến bảo mật hoặc thao túng dữ liệu."
        return {
            "blocked": True,
            "intent": "BLOCKED",
            "validation_passed": False,
            "validation_result": {
                "passed": False,
                "confidence": 0.0,
                "warnings": ["Guardrail exception"]
            },
            "response": safe_ans,
            "final_answer": safe_ans,
            "agent_path": new_path,
            "latency": new_latency,
            "errors": new_errors
        }
