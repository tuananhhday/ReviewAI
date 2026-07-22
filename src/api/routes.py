import re
from collections import defaultdict
from typing import Any

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse

from src.agents.graph import agent
from src.agents.multi_agent_graph import multi_agent_graph
from src.config import get_settings
from src.models.schemas import (
    AnalyzeReviewBatchRequest,
    AnalyzeReviewBatchResponse,
    AspectSentimentResult,
    ChatRequest,
    ChatResponse,
    EmbeddingRequest,
    EmbeddingResponse,
    OperationalErrorResult,
    ReviewAnalysisResult,
)
from src.schemas.multi_agent_chat import MultiAgentChatRequest, MultiAgentChatResponse
from src.services.embedding import embed_texts
from src.services.error_clustering import ErrorClusteringService
from src.services.ingestion import IngestionService
from src.services.pii_guard import PIIGuardLayer
from src.services.responder import SmartResponder
from src.services.sentiment_analyzer import SentimentAnalyzer

router = APIRouter()

ASPECT_NAMES = [
    "room_quality",
    "dining",
    "service",
    "cleanliness",
    "location",
    "pricing",
    "facilities",
    "staff_attitude",
]


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    """Chat with the AI agent."""
    import uuid
    from src.services.db_service import DBService
    try:
        session_id = request.session_id or f"transient-{uuid.uuid4()}"
        # recursion_limit=25 caps the tool-call loop to avoid infinite loops and random timeout errors
        config = {"configurable": {"thread_id": session_id}, "recursion_limit": 25}

        # Check if state is in checkpointer. If not, seed from PostgreSQL DB.
        state_snapshot = await agent.aget_state(config)
        if not state_snapshot.values:
            messages, summary, previous_context = DBService.get_chat_history(session_id)
            await agent.aupdate_state(
                config,
                {
                    "messages": messages,
                    "summary": summary,
                    "previous_context": previous_context,
                    "conversation_history": messages,
                    "hotel_id": str(request.hotel_id) if request.hotel_id is not None else None,
                    "session_id": session_id
                }
            )
        else:
            # Always update hotel_id in the state with request.hotel_id if it changes
            current_state = state_snapshot.values
            if request.hotel_id is not None and current_state.get("hotel_id") != str(request.hotel_id):
                await agent.aupdate_state(
                    config,
                    {
                        "hotel_id": str(request.hotel_id)
                    }
                )

        result = await agent.ainvoke({
            "query": request.message,
            "context": request.context,
        }, config=config)
        if result.get("error") and not result.get("response"):
            raise HTTPException(status_code=500, detail=result.get("error"))
        return ChatResponse(
            response=result.get("response", ""),
            analysis=result.get("analysis", ""),
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/chat/multi-agent", response_model=MultiAgentChatResponse)
async def chat_multi_agent(request: MultiAgentChatRequest):
    """Chat with the Multi-Agent RAG system."""
    import uuid
    import time
    from src.services.db_service import DBService
    from src.schemas.multi_agent_chat import EvidenceItem, ValidationResult
    
    # 1. Validate message is not empty
    if not request.message or not request.message.strip():
        raise HTTPException(status_code=422, detail="Message cannot be empty")
        
    start_time = time.perf_counter()
    session_id = request.session_id or f"transient-{uuid.uuid4()}"
    
    try:
        # recursion_limit=25 caps the tool-call loop to avoid infinite loops and random timeout errors
        config = {"configurable": {"thread_id": session_id}, "recursion_limit": 25}

        # Query hotel details
        hotel_name = "Khách sạn"
        hotel_info_context = ""
        pg_hotel_id = None
        if request.hotel_id is not None:
            try:
                pg_hotel_id = int(request.hotel_id)
            except ValueError:
                pass
        if pg_hotel_id is not None:
            conn = DBService.get_connection()
            if conn:
                cursor = conn.cursor()
                try:
                    cursor.execute("SELECT name, address, city, country, star_rating, description FROM hotels WHERE id = %s", (pg_hotel_id,))
                    row = cursor.fetchone()
                    if row:
                        hotel_name = row[0]
                        address = row[1] or "N/A"
                        city = row[2] or "N/A"
                        country = row[3] or "Vietnam"
                        star_rating = row[4] or "N/A"
                        description = row[5] or "N/A"
                        hotel_info_context = (
                            f"Hotel Name: {hotel_name}\n"
                            f"Address: {address}, {city}, {country}\n"
                            f"Star Rating: {star_rating} stars\n"
                            f"Description: {description}"
                        )
                except Exception:
                    pass
                finally:
                    cursor.close()
                    conn.close()

        # Check if state is in checkpointer. If not, seed from PostgreSQL DB.
        state_snapshot = await multi_agent_graph.aget_state(config)
        
        filters_dict = request.filters if request.filters else {}
        options_dict = request.options if request.options else {}
        
        hotel_id_str = str(request.hotel_id) if request.hotel_id is not None else None
        
        if not state_snapshot.values:
            messages, summary, previous_context = DBService.get_chat_history(session_id)
            await multi_agent_graph.aupdate_state(
                config,
                {
                    "messages": messages,
                    "summary": summary,
                    "previous_context": previous_context,
                    "conversation_history": messages,
                    "hotel_id": hotel_id_str,
                    "context": hotel_info_context,
                    "session_id": session_id,
                    "metadata": {
                        "intent": "GENERAL",
                        "filters": filters_dict,
                        "options": options_dict
                    }
                }
            )
        else:
            # Always update hotel_id and metadata in the state with request
            await multi_agent_graph.aupdate_state(
                config,
                {
                    "hotel_id": hotel_id_str,
                    "context": hotel_info_context,
                    "metadata": {
                        "filters": filters_dict,
                        "options": options_dict
                    }
                }
            )

        result = await multi_agent_graph.ainvoke({
            "query": request.message,
            "context": hotel_info_context,
        }, config=config)
        
        if result.get("error") and not result.get("response"):
            raise Exception(result.get("error"))
            
        answer = result.get("response", "")
        intent = result.get("metadata", {}).get("intent", "GENERAL")
        short_circuit = result.get("metadata", {}).get("short_circuit", False)
        
        # Use real agent_path from state graph (populated by each agent node)
        real_agent_path = result.get("agent_path", [])
        if real_agent_path:
            agent_path = real_agent_path
        elif short_circuit:
            agent_path = ["guardrail", "formatter", "memory_save"]
        else:
            agent_path = [
                "guardrail", 
                "memory_load", 
                "intent_router", 
                "rag_retrieval", 
                "data_analyst", 
                "validation", 
                "formatter", 
                "memory_save"
            ]
            
        evidence_list = []
        raw_evidence = result.get("evidence") or result.get("evidence_list") or []
        for ev in raw_evidence:
            if not isinstance(ev, dict):
                continue
            evidence_list.append(
                EvidenceItem(
                    review_id=ev.get("review_id") or ev.get("reviewId"),
                    platform=ev.get("platform"),
                    rating=ev.get("rating"),
                    review_date=ev.get("review_date") or ev.get("reviewDate"),
                    quote=ev.get("quote") or "",
                    score=ev.get("score")
                )
            )
            
        actions = result.get("actions") or result.get("actions_list") or []
        
        val_res = result.get("validation_result", { "passed": True, "confidence": 1.0, "warnings": [] })
        validation_result = ValidationResult(
            passed=val_res.get("passed", True),
            confidence=val_res.get("confidence", 1.0),
            warnings=val_res.get("warnings", [])
        )
        
        latency_ms = int((time.perf_counter() - start_time) * 1000)

        # Build response metadata including hotel info and per-agent latency detail
        agent_latency_detail = result.get("latency", {})
        resp_metadata = {
            "hotel_id": hotel_id_str,
            "hotel_name": hotel_name
        }
        
        # Include latency detail if client requested agent trace or always include it
        options_dict_check = request.options if request.options else {}
        if options_dict_check.get("returnAgentTrace") or options_dict_check.get("return_agent_trace"):
            resp_metadata["latency"] = agent_latency_detail
            resp_metadata["agent_path"] = agent_path
        else:
            # Always include latency summary
            resp_metadata["latency"] = agent_latency_detail

        return MultiAgentChatResponse(
            answer=answer,
            intent=intent,
            agent_path=agent_path,
            agentPath=agent_path,
            evidence=evidence_list,
            actions=actions if actions else [],
            validation=validation_result,
            trace_id=session_id,
            traceId=session_id,
            latency_ms=latency_ms,
            latencyMs=latency_ms,
            metadata=resp_metadata
        )
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        error_type = type(e).__name__
        logger_msg = f"[chat_multi_agent] Error: {error_type}: {e}\n{traceback.format_exc()}"
        import logging
        logging.getLogger("ReviewMind-Routes").error(logger_msg)
        return JSONResponse(
            status_code=500,
            content={
                "answer": "Hiện tại AI service gặp lỗi khi xử lý yêu cầu. Vui lòng thử lại sau.",
                "intent": "GENERAL",
                "agent_path": [],
                "evidence": [],
                "actions": [],
                "validation": {
                    "passed": False,
                    "confidence": 0.0,
                    "warnings": [error_type]
                },
                "trace_id": session_id,
                "latency_ms": 0,
                "metadata": {}
            }
        )


@router.post("/chat/single-hotel-assistant", response_model=MultiAgentChatResponse)
async def chat_single_hotel_assistant(request: MultiAgentChatRequest):
    """Chat with the Single Hotel Assistant (delegates to multi-agent graph)."""
    return await chat_multi_agent(request)



@router.post("/ai/embeddings", response_model=EmbeddingResponse)
async def create_embeddings(request: EmbeddingRequest) -> EmbeddingResponse:
    """Generate 384-dim embeddings for semantic search (pgvector)."""
    if not request.texts:
        return EmbeddingResponse(model="none", dimension=0, embeddings=[])

    model_name, dimension, vectors = embed_texts(request.texts)
    return EmbeddingResponse(model=model_name, dimension=dimension, embeddings=vectors)


@router.post("/ai/analyze-review-batch", response_model=AnalyzeReviewBatchResponse)
async def analyze_review_batch(
    request: AnalyzeReviewBatchRequest,
) -> AnalyzeReviewBatchResponse:
    """Run the review intelligence pipeline for a batch of hotel reviews."""
    analyzed_reviews: list[ReviewAnalysisResult] = []
    extracted_errors: list[dict[str, Any]] = []

    for review in request.reviews:
        normalized_text = IngestionService.normalize_text(review.text)
        language = _safe_detect_language(normalized_text, review.language)
        sanitized_text = _safe_anonymize(normalized_text)
        absa = _safe_analyze_sentiment(sanitized_text)
        aspects = _serialize_aspects(absa)
        negative_aspects = [
            name
            for name, result in aspects.items()
            if result.sentiment.lower() == "negative"
        ]

        operational_error = _safe_extract_error(sanitized_text, negative_aspects)
        suggested_response = _safe_generate_response(
            sanitized_text=sanitized_text,
            language_code=language["language_code"],
            operational_error=operational_error,
            negative_aspects=negative_aspects,
        )

        analyzed_review = ReviewAnalysisResult(
            review_id=review.id,
            normalized_text=normalized_text,
            sanitized_text=sanitized_text,
            language=language,
            rating=review.rating,
            source=review.source,
            aspects=aspects,
            negative_aspects=negative_aspects,
            operational_error=operational_error,
            suggested_response=suggested_response,
        )
        analyzed_reviews.append(analyzed_review)

        if operational_error.has_error and operational_error.error_description:
            extracted_errors.append(
                {
                    "feedback_id": str(review.id),
                    "review_id": review.id,
                    "error_description": operational_error.error_description,
                    "aspect": operational_error.aspect,
                    "impact_score": operational_error.impact_score or 1,
                    "sanitized_text": sanitized_text,
                    "language": language["language_code"],
                }
            )

    clusters = _safe_cluster_errors(extracted_errors)
    recommendations = _build_recommendations(clusters)

    return AnalyzeReviewBatchResponse(
        hotel_id=request.hotel_id,
        reviews=analyzed_reviews,
        clusters=clusters,
        recommendations=recommendations,
    )


@router.get("/status")
async def agent_status():
    """Check agent status."""
    return {"status": "ready", "agent": "LangGraph Agent v1.0"}


def _safe_detect_language(text: str, fallback_code: str | None) -> dict[str, str]:
    try:
        result = IngestionService.detect_language(text)
        if result.get("language_code"):
            return {
                "language_code": str(result.get("language_code", "unknown")),
                "language_name": str(result.get("language_name", "Unknown")),
            }
    except Exception:
        pass

    code = (fallback_code or "unknown").lower()
    return {"language_code": code, "language_name": code.upper()}


def _safe_anonymize(text: str) -> str:
    if not _has_configured_llm():
        return _regex_anonymize(text)

    try:
        return PIIGuardLayer.anonymize(text)
    except Exception:
        return _regex_anonymize(text)


def _safe_analyze_sentiment(text: str):
    if not _has_configured_llm():
        return SentimentAnalyzer._get_mock_absa(text)

    try:
        return SentimentAnalyzer.analyze(text)
    except Exception:
        return SentimentAnalyzer._get_mock_absa(text)


def _serialize_aspects(absa: Any) -> dict[str, AspectSentimentResult]:
    aspects: dict[str, AspectSentimentResult] = {}
    for name in ASPECT_NAMES:
        value = getattr(absa, name, None)
        aspects[name] = AspectSentimentResult(
            sentiment=getattr(value, "sentiment", "Not Mentioned"),
            evidence=getattr(value, "evidence", None),
        )
    return aspects


def _safe_extract_error(
    sanitized_text: str,
    negative_aspects: list[str],
) -> OperationalErrorResult:
    if not negative_aspects:
        return OperationalErrorResult()

    if not _has_configured_llm():
        error = ErrorClusteringService._get_mock_error(sanitized_text)
    else:
        try:
            error = ErrorClusteringService.extract_error(sanitized_text)
        except Exception:
            error = ErrorClusteringService._get_mock_error(sanitized_text)

    if not error or not getattr(error, "has_error", False):
        return OperationalErrorResult()

    return OperationalErrorResult(
        has_error=True,
        error_description=getattr(error, "error_description", None),
        aspect=getattr(error, "aspect", None),
        impact_score=getattr(error, "impact_score", None),
    )


def _safe_generate_response(
    sanitized_text: str,
    language_code: str,
    operational_error: OperationalErrorResult,
    negative_aspects: list[str],
) -> str | None:
    if not negative_aspects and not operational_error.has_error:
        return None

    if not _has_configured_llm():
        return SmartResponder.SAFE_TEMPLATES.get(
            language_code.lower(),
            SmartResponder.SAFE_TEMPLATES["en"],
        )

    errors_summary = operational_error.error_description or ", ".join(negative_aspects)
    try:
        return SmartResponder.generate_response(
            sanitized_text=sanitized_text,
            detected_lang=language_code,
            errors_summary=errors_summary,
        )
    except Exception:
        return SmartResponder.SAFE_TEMPLATES.get(
            language_code.lower(),
            SmartResponder.SAFE_TEMPLATES["en"],
        )


def _safe_cluster_errors(errors: list[dict[str, Any]]) -> list[dict[str, Any]]:
    if not errors:
        return []

    if not _has_configured_llm():
        return _fallback_cluster_errors(errors)

    try:
        return ErrorClusteringService.cluster_errors(errors)
    except Exception:
        return _fallback_cluster_errors(errors)


def _regex_anonymize(text: str) -> str:
    sanitized = text
    sanitized = re.sub(
        r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}",
        "[EMAIL]",
        sanitized,
    )
    sanitized = re.sub(r"(?:\+?84|0)(?:\s*\d){9,10}\b", "[PHONE]", sanitized)
    sanitized = re.sub(
        r"(?i)\b(room|phong|phong so|room number|room #)\s*(\w+)\b",
        r"\1 [ROOM_NUM]",
        sanitized,
    )
    return sanitized


def _fallback_cluster_errors(errors: list[dict[str, Any]]) -> list[dict[str, Any]]:
    grouped: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for item in errors:
        key = str(item.get("error_description") or "Operational issue")
        grouped[key].append(item)

    clusters: list[dict[str, Any]] = []
    for index, (name, items) in enumerate(grouped.items()):
        frequency = len(items)
        avg_impact = sum(int(item.get("impact_score") or 1) for item in items) / frequency
        clusters.append(
            {
                "cluster_id": str(index),
                "cluster_name": name,
                "frequency": frequency,
                "average_impact": round(avg_impact, 2),
                "priority_score": round(frequency * avg_impact, 2),
                "items": items,
            }
        )
    return sorted(clusters, key=lambda item: item["priority_score"], reverse=True)


def _has_configured_llm() -> bool:
    settings = get_settings()
    return any(
        [
            _is_real_key(settings.openai_api_key, ["your-key-here", "sk-your-key-here"]),
            _is_real_key(settings.openrouter_api_key, ["your-openrouter-key-here"]),
            _is_real_key(settings.gemini_api_key, ["your-gemini-key-here"]),
        ]
    )


def _is_real_key(value: str | None, placeholders: list[str]) -> bool:
    normalized = (value or "").strip()
    if not normalized:
        return False
    return normalized.lower() not in {placeholder.lower() for placeholder in placeholders}


def _build_recommendations(clusters: list[dict[str, Any]]) -> list[dict[str, Any]]:
    recommendations: list[dict[str, Any]] = []
    for cluster in clusters:
        cluster_name = str(cluster.get("cluster_name") or "Operational issue").lower()
        
        if "check-in" in cluster_name or "nhận phòng" in cluster_name or "lễ tân" in cluster_name:
            title = "Tối ưu quy trình check-in giờ cao điểm"
            rec = (
                "Khách đang phản ánh check-in chậm. Cần giảm thời gian chờ và chuẩn bị thông tin khách trước khi đến.\n\n"
                "**Các hành động đề xuất:**\n"
                "- Bố trí thêm nhân sự lễ tân vào khung giờ cao điểm\n"
                "- Chuẩn bị pre-checkin cho khách đã đặt phòng\n"
                "- Tạo quầy ưu tiên cho khách gia đình hoặc khách đoàn\n"
                "- Theo dõi thời gian check-in trung bình mỗi ngày"
            )
        elif "ồn" in cluster_name or "cách âm" in cluster_name:
            title = "Giảm tiếng ồn và cải thiện cách âm phòng"
            rec = (
                "Khách phản ánh phòng ồn. Đây là vấn đề ảnh hưởng trực tiếp đến giấc ngủ và điểm rating.\n\n"
                "**Các hành động đề xuất:**\n"
                "- Kiểm tra các phòng bị phản ánh nhiều về tiếng ồn\n"
                "- Ưu tiên xếp phòng yên tĩnh cho khách gia đình\n"
                "- Bổ sung gioăng cửa hoặc rèm cách âm nếu cần\n"
                "- Ghi chú phòng có nguy cơ ồn trong hệ thống vận hành"
            )
        elif "vệ sinh" in cluster_name or "dơ" in cluster_name or "bẩn" in cluster_name or "sạch" in cluster_name:
            title = "Tăng kiểm soát chất lượng vệ sinh phòng"
            rec = (
                "Khách hàng phàn nàn về vệ sinh phòng. Cần nâng cao tiêu chuẩn làm sạch và quy trình kiểm tra phòng.\n\n"
                "**Các hành động đề xuất:**\n"
                "- Tổ chức đào tạo lại quy trình vệ sinh phòng tiêu chuẩn\n"
                "- Thực hiện kiểm tra chéo giữa các tầng/khu vực\n"
                "- Sử dụng checklist kiểm tra vệ sinh phòng nghiêm ngặt trước khi bàn giao\n"
                "- Thay thế ngay trang thiết bị buồng phòng cũ hỏng"
            )
        elif "ẩm thực" in cluster_name or "ăn sáng" in cluster_name or "đồ ăn" in cluster_name or "nhà hàng" in cluster_name:
            title = "Cải thiện chất lượng bữa sáng và đồ ăn"
            rec = (
                "Khách hàng chưa hài lòng về đồ ăn/bữa sáng. Cần rà soát chất lượng thực phẩm và thái độ phục vụ tại nhà hàng.\n\n"
                "**Các hành động đề xuất:**\n"
                "- Đa dạng hóa thực đơn bữa sáng buffet hàng ngày\n"
                "- Giám sát kỹ nhiệt độ và độ tươi ngon của thức ăn\n"
                "- Đào tạo kỹ năng phục vụ và giao tiếp cho nhân viên nhà hàng\n"
                "- Thu thập ý kiến trực tiếp của khách tại nhà hàng để cải tiến ngay"
            )
        elif "giá" in cluster_name or "chi phí" in cluster_name or "tương xứng" in cluster_name:
            title = "Xử lý vấn đề: Giá trị chưa tương xứng"
            rec = (
                "Khách cảm thấy giá chưa tương xứng với trải nghiệm. Cần tối ưu dịch vụ đi kèm hoặc nâng cấp trải nghiệm khách hàng để tăng cảm giác giá trị.\n\n"
                "**Các hành động đề xuất:**\n"
                "- Rà soát chính sách giá bán so với các đối thủ cạnh tranh trực tiếp\n"
                "- Bổ sung các dịch vụ miễn phí đi kèm (welcome drink, buffet sáng...)\n"
                "- Tăng cường chất lượng chăm sóc khách hàng trong suốt thời gian lưu trú\n"
                "- Đề xuất voucher giảm giá cho lần đặt phòng tiếp theo"
            )
        else:
            title = f"Xử lý vấn đề: {cluster.get('cluster_name') or 'Vấn đề vận hành'}"
            rec = (
                "Khách phản ánh vấn đề vận hành liên quan. Cần rà soát quy trình, phân công nhân sự chịu trách nhiệm xử lý và theo dõi đánh giá phản hồi sau khắc phục.\n\n"
                "**Các hành động đề xuất:**\n"
                "- Xác minh bằng chứng từ các review phản ánh\n"
                "- Chỉ định trưởng bộ phận liên quan chịu trách nhiệm trực tiếp\n"
                "- Lập kế hoạch khắc phục sự cố trong vòng 48 giờ\n"
                "- Đánh giá lại mức độ hài lòng của khách hàng sau khi triển khai"
            )

        recommendations.append(
            {
                "cluster_id": cluster.get("cluster_id"),
                "title": title,
                "priority_score": cluster.get("priority_score", 0),
                "recommendation": rec,
            }
        )
    return recommendations
