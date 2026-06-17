import re
import json
import logging
from src.agents.state import AgentState
from src.services.chatbot_pipeline import ChatbotPipelineService, IntentFilterOutput
from src.services.db_service import DBService

logger = logging.getLogger("ReviewMind-Agent-Nodes")


async def analyze_node(state: AgentState) -> dict:
    """Step 2, 3, 4: Phân tích query, sửa lỗi chính tả và nhận diện intent/filters."""
    query = state.get("query", "")
    logger.info(f"LangGraph analyze_node started with query: '{query}'")

    # Module 1: Normalize query
    normalized_query = await ChatbotPipelineService.normalize_query(query)
    
    # Module 2: Intent & Filter routing
    intent_filters = await ChatbotPipelineService.detect_intent_and_filters(normalized_query)
    
    return {
        "query": normalized_query,
        "metadata": {
            "intent": intent_filters.intent,
            "filters": intent_filters.model_dump()
        }
    }


async def respond_node(state: AgentState) -> dict:
    """Step 5, 6, 7, 8, 9: Truy vấn DB, sinh câu trả lời, validate và trả về."""
    query = state.get("query", "")
    context = state.get("context", "")
    hotel_id = state.get("hotel_id")
    metadata = state.get("metadata", {})
    
    intent = metadata.get("intent", "REVIEW_COUNT")
    filters = metadata.get("filters", {})
    
    intent_filters = IntentFilterOutput(**filters)
    
    # Lấy hotel_id từ context nếu state.hotel_id không được truyền
    extracted_hotel_id = hotel_id
    if not extracted_hotel_id and context:
        match = re.search(r"Hotel Name:\s*([^\n]+)", context)
        if match:
            extracted_hotel_id = match.group(1).strip()
            
    # Module 3: Database query & Context builder
    db_data = DBService.query_data(extracted_hotel_id, intent, filters)
    grounded_context = ChatbotPipelineService.build_grounded_context(db_data, intent_filters, context)
    
    # Module 4: LLM Generation
    llm_answer = await ChatbotPipelineService.generate_llm_answer(query, intent_filters, grounded_context, db_data)
    
    # Module 5: Anti-hallucination validation
    validation_passed, validation_error = ChatbotPipelineService.validate_output(llm_answer, db_data, intent)
    
    if not validation_passed:
        logger.warning(f"Anti-hallucination validation FAILED. Error: {validation_error}")
        final_answer = "Hiện tại chưa có đủ dữ liệu để kết luận."
        analysis = f"[BLOCKED] Validation failed: {validation_error}"
    else:
        logger.info("Anti-hallucination validation PASSED.")
        final_answer = llm_answer
        analysis = f"Intent: {intent}\nFilters: {json.dumps(filters, ensure_ascii=False)}"
        
    return {
        "response": final_answer,
        "analysis": analysis
    }
