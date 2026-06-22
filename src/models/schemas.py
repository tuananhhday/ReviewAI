from typing import Any

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=5000, description="User message")
    context: str = Field(default="", description="Optional context information for RAG")
    hotel_id: str | int | None = Field(default=None, description="Optional Hotel ID")
    session_id: str | None = Field(default=None, description="Optional conversation session ID")



class ChatResponse(BaseModel):
    response: str = Field(..., description="Agent response")
    analysis: str = Field(default="", description="Internal analysis")


class AiReviewInput(BaseModel):
    id: str | int = Field(..., description="Source review id")
    text: str = Field(..., min_length=1, description="Raw review text")
    rating: float | None = Field(default=None, description="Optional original rating")
    language: str | None = Field(default=None, description="Optional source language code")
    source: str | None = Field(default=None, description="Optional review platform/source")


class AnalyzeReviewBatchRequest(BaseModel):
    hotel_id: str | int = Field(..., description="Hotel id from the caller system")
    reviews: list[AiReviewInput] = Field(default_factory=list, description="Reviews to analyze")


class AspectSentimentResult(BaseModel):
    sentiment: str
    evidence: str | None = None


class OperationalErrorResult(BaseModel):
    has_error: bool = False
    error_description: str | None = None
    aspect: str | None = None
    impact_score: int | None = None


class ReviewAnalysisResult(BaseModel):
    review_id: str | int
    normalized_text: str
    sanitized_text: str
    language: dict[str, str]
    rating: float | None = None
    source: str | None = None
    aspects: dict[str, AspectSentimentResult]
    negative_aspects: list[str] = Field(default_factory=list)
    operational_error: OperationalErrorResult
    suggested_response: str | None = None


class AnalyzeReviewBatchResponse(BaseModel):
    hotel_id: str | int
    reviews: list[ReviewAnalysisResult]
    clusters: list[dict[str, Any]] = Field(default_factory=list)
    recommendations: list[dict[str, Any]] = Field(default_factory=list)


class EmbeddingRequest(BaseModel):
    texts: list[str] = Field(default_factory=list, description="Texts to embed")


class EmbeddingResponse(BaseModel):
    model: str = Field(..., description="Embedding model identifier")
    dimension: int = Field(..., description="Vector dimension")
    embeddings: list[list[float]] = Field(
        default_factory=list, description="One vector per input text"
    )
