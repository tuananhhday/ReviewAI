from src.agents.state import AgentState
from src.services.llm import get_llm


async def analyze_node(state: AgentState) -> dict:
    """Phân tích query và ngữ cảnh của khách sạn."""
    query = state.get("query", "")
    context = state.get("context", "")

    llm = get_llm()
    prompt = (
        f"You are a hospitality data analyst. Your job is to analyze the user's query and summarize "
        f"the key metrics and details from the provided context (which includes hotel details, top issues, recommendations, and reviews) "
        f"that are relevant to answering the query.\n\n"
        f"Context:\n{context}\n\n"
        f"User Query: {query}\n\n"
        f"Guard-rail / Strict Rules:\n"
        f"1. UNRELATED QUERY GUARD-RAIL: First, determine if the User Query is related to the hotel, its reviews, services, amenities, operations, recommendations, or competitor comparisons. "
        f"If the query is completely unrelated to hotels or hospitality operations (e.g., coding help, general knowledge not about the hotel, sports, joke requests, etc.), "
        f"you MUST respond ONLY with the exact text '[UNRELATED_QUERY]' and nothing else.\n"
        f"2. RATING GUARD-RAIL: Only extract and summarize average ratings, scores, or stars of the hotel (e.g. '6.82/10', 'average rating', 'sao', 'điểm') "
        f"if the user query is specifically asking about the ratings, scores, stars, or overall evaluation of the hotel. "
        f"If the user query is about other specific aspects or unrelated topics, do NOT mention or include the average rating score in your summary.\n\n"
        f"Provide a brief summary (in Vietnamese) of the key details from the context that answer the query. "
        f"If the context doesn't contain enough information to answer, state that clearly."
    )
    try:
        response = await llm.ainvoke(prompt)
        analysis = response.content.strip()
        return {"analysis": analysis}
    except Exception as e:
        # Raise exception so the graph fails and triggers backend error handling/fallback
        raise e


async def respond_node(state: AgentState) -> dict:
    """Tạo câu trả lời tự nhiên cho người dùng dựa trên phân tích và ngữ cảnh."""
    query = state.get("query", "")
    context = state.get("context", "")
    analysis = state.get("analysis", "")
    error = state.get("error")

    if error:
        raise ValueError(error)

    if "[UNRELATED_QUERY]" in analysis or "[UNRELATED_QUERY]" in query:
        return {
            "response": "Xin lỗi, tôi chỉ có thể hỗ trợ giải đáp các câu hỏi liên quan đến khách sạn, đánh giá của khách hàng và hoạt động vận hành dịch vụ. Vui lòng đặt câu hỏi liên quan đến chủ đề này!"
        }

    llm = get_llm()
    prompt = (
        f"You are 'Trợ lý ReviewAI', a helpful and professional AI Hotel Assistant.\n"
        f"Answer the user query in a natural, polite Vietnamese response based on the analysis summary and context provided.\n\n"
        f"Context:\n{context}\n\n"
        f"Analysis Summary:\n{analysis}\n\n"
        f"User Query: {query}\n\n"
        f"Rules:\n"
        f"1. Respond naturally in Vietnamese.\n"
        f"2. Use bullet points and bold formatting to make it easy to read.\n"
        f"3. Do not invent any data. Only use details from the provided context. If the context does not contain relevant information, politely state that you do not have that data.\n"
        f"4. Maintain a helpful and professional tone.\n"
        f"5. Guard-rail: Only mention the average rating, scores, or stars of the hotel (such as '6.82/10', 'sao', 'điểm trung bình') if the user explicitly asked for them, or if it is directly relevant to answering the query. Otherwise, focus only on answering the user's specific question.\n"
        f"6. If the query is unrelated to the hotel, politely refuse to answer.\n\n"
        f"Answer:"
    )
    try:
        response = await llm.ainvoke(prompt)
        res_text = response.content.strip()
        return {"response": res_text}
    except Exception as e:
        raise e
