from langgraph.graph import END, StateGraph
from langgraph.prebuilt import ToolNode

from src.agents.nodes.example_node import (
    analyze_node,
    agent_node,
    summarize_conversation_node,
    save_memory_node,
)
from src.agents.state import AgentState
from src.agents.tools.example_tool import (
    search_knowledge,
    get_hotel_stats,
    generate_smart_reply,
    calculate_priority,
    calculate,
)

# Export agent tools list
tools = [search_knowledge, get_hotel_stats, generate_smart_reply, calculate_priority, calculate]
tool_node = ToolNode(tools)


def should_continue(state: AgentState) -> str:
    """Route to tools node if the agent requested tool calls, otherwise proceed to summarization."""
    messages = state.get("messages", [])
    if not messages:
        return "summarize"
    
    last_message = messages[-1]
    if hasattr(last_message, "tool_calls") and last_message.tool_calls:
        return "tools"
    return "summarize"


def build_graph() -> StateGraph:
    graph = StateGraph(AgentState)

    # Add nodes
    graph.add_node("analyze", analyze_node)
    graph.add_node("agent", agent_node)
    graph.add_node("tools", tool_node)
    graph.add_node("summarize", summarize_conversation_node)
    graph.add_node("save_memory", save_memory_node)

    # Add edges
    graph.set_entry_point("analyze")
    graph.add_edge("analyze", "agent")
    
    graph.add_conditional_edges(
        "agent",
        should_continue,
        {
            "tools": "tools",
            "summarize": "summarize",
        }
    )
    
    graph.add_edge("tools", "agent")
    graph.add_edge("summarize", "save_memory")
    graph.add_edge("save_memory", END)

    return graph.compile()


agent = build_graph()
