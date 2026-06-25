from typing import TypedDict, Annotated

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
