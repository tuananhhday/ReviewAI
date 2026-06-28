import re
from collections import defaultdict
from typing import Any

from fastapi import APIRouter, HTTPException

from src.agents.graph import agent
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
