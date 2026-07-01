from typing import TypedDict, Annotated, Any
import time


def reduce_messages(left: list, right: list) -> list:
    if not left:
        left = []
    if not right:
        return left
    if right[0] is None:
        return right[1:]
    return left + right


class AgentState(TypedDict, total=False):
    """State schema cho LangGraph agent.

    Mỗi node đọc và ghi vào state này.
    total=False cho phép tất cả fields là optional.
    """

    # --- Compatibility fields ---
    query: str
    context: str
    analysis: str
    response: str
    error: str
    metadata: dict
    hotel_id: str
    messages: Annotated[list, reduce_messages]
    summary: str
    session_id: str
    conversation_history: list
    previous_context: str
    evidence_list: list
    validation_result: dict
    actions_list: list

    # --- New normalized fields ---
    raw_query: str
    normalized_query: str
    user_id: str | None
    user_role: str | None
    organization_id: str | None

    intent: str
    intents: list[str]
    filters: dict
    confidence: float

    agent_path: list[str]

    retrieved_reviews: list[dict]
    stats: dict
    issue_clusters: list[dict]
    competitor_data: list[dict]
    recommendations: list[dict]
    smart_reply: str | None

    evidence: list[dict]
    draft_answer: str
    final_answer: str

    validation_passed: bool
    validation_warnings: list[str]
    confidence_score: float

    blocked: bool

    latency: dict
    errors: list[dict]


# --- Helper functions ---

def append_agent_path(state: dict, agent_name: str) -> list[str]:
    """Helper to append an agent name to the agent execution path."""
    path = list(state.get("agent_path") or [])
    if agent_name not in path:
        path.append(agent_name)
    return path


def add_latency(state: dict, agent_name: str, milliseconds: float | int) -> dict:
    """Helper to record execution latency for an agent."""
    latency = dict(state.get("latency") or {})
    latency[agent_name] = milliseconds
    return latency


def add_error(state: dict, agent_name: str, error: Any) -> list[dict]:
    """Helper to record an execution error for an agent."""
    errors = list(state.get("errors") or [])
    errors.append({
        "agent": agent_name,
        "error": str(error),
        "timestamp": time.time()
    })
    return errors


def safe_get_filters(state: dict) -> dict:
    """Helper to retrieve filters safely from either state or metadata."""
    filters = state.get("filters")
    if isinstance(filters, dict):
        return filters
    metadata = state.get("metadata")
    if isinstance(metadata, dict):
        return metadata.get("filters") or {}
    return {}
