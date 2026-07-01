from pydantic import BaseModel, Field


class MultiAgentChatRequest(BaseModel):
    message: str
    hotel_id: str | int | None = None
    session_id: str | None = None
    mode: str | None = None
    user: dict | None = None
    filters: dict | None = None
    options: dict | None = None


class EvidenceItem(BaseModel):
    review_id: str | int | None = None
    platform: str | None = None
    rating: float | None = None
    review_date: str | None = None
    quote: str = ""
    score: float | None = None


class ValidationResult(BaseModel):
    passed: bool
    confidence: float
    warnings: list[str] = Field(default_factory=list)


class MultiAgentChatResponse(BaseModel):
    answer: str
    intent: str = "GENERAL"
    agent_path: list[str] = Field(default_factory=list)
    agentPath: list[str] = Field(default_factory=list)
    evidence: list[EvidenceItem] = Field(default_factory=list)
    actions: list[dict] = Field(default_factory=list)
    validation: ValidationResult
    trace_id: str = ""
    traceId: str = ""
    latency_ms: int = 0
    latencyMs: int = 0
    metadata: dict = Field(default_factory=dict)
