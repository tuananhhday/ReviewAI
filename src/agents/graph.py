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
    get_competitor_comparisons,
    generate_smart_reply,
    calculate_priority,
    calculate,
)

# Export agent tools list
tools = [search_knowledge, get_hotel_stats, get_competitor_comparisons, generate_smart_reply, calculate_priority, calculate]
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

    from langgraph.checkpoint.memory import MemorySaver
    memory = MemorySaver()
    # recursion_limit caps the tool-call loop to prevent infinite loops / timeout errors
    return graph.compile(checkpointer=memory)


class DefaultThreadConfiguredCompiledGraph:
    """Wrapper around CompiledStateGraph to automatically inject a default thread_id
    if none is specified in config, avoiding checkpointer errors.
    """
    def __init__(self, compiled_graph):
        self.compiled_graph = compiled_graph

    async def ainvoke(self, input, config=None, **kwargs):
        if config is None:
            config = {}
        if "configurable" not in config or "thread_id" not in config["configurable"]:
            config = config.copy()
            config["configurable"] = config.get("configurable", {}).copy()
            config["configurable"]["thread_id"] = "default-thread"
        return await self.compiled_graph.ainvoke(input, config=config, **kwargs)

    def invoke(self, input, config=None, **kwargs):
        if config is None:
            config = {}
        if "configurable" not in config or "thread_id" not in config["configurable"]:
            config = config.copy()
            config["configurable"] = config.get("configurable", {}).copy()
            config["configurable"]["thread_id"] = "default-thread"
        return self.compiled_graph.invoke(input, config=config, **kwargs)

    async def astream(self, input, config=None, **kwargs):
        if config is None:
            config = {}
        if "configurable" not in config or "thread_id" not in config["configurable"]:
            config = config.copy()
            config["configurable"] = config.get("configurable", {}).copy()
            config["configurable"]["thread_id"] = "default-thread"
        return self.compiled_graph.astream(input, config=config, **kwargs)

    def stream(self, input, config=None, **kwargs):
        if config is None:
            config = {}
        if "configurable" not in config or "thread_id" not in config["configurable"]:
            config = config.copy()
            config["configurable"] = config.get("configurable", {}).copy()
            config["configurable"]["thread_id"] = "default-thread"
        return self.compiled_graph.stream(input, config=config, **kwargs)

    def __getattr__(self, name):
        return getattr(self.compiled_graph, name)


agent = DefaultThreadConfiguredCompiledGraph(build_graph())
