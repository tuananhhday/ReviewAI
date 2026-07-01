from langgraph.graph import END, StateGraph
from langgraph.checkpoint.memory import MemorySaver

from src.agents.state import AgentState
from src.agents.nodes.guardrail_agent import guardrail_agent
from src.agents.nodes.intent_router_agent import intent_router_agent
from src.agents.nodes.rag_agent import rag_agent
from src.agents.nodes.data_agent import data_agent
from src.agents.nodes.issue_agent import issue_agent
from src.agents.nodes.competitor_agent import competitor_agent
from src.agents.nodes.validation_agent import validation_agent
from src.agents.nodes.formatter_agent import formatter_agent
from src.agents.nodes.memory_agent import memory_agent


def route_by_intent(state: AgentState) -> str:
    """Determine path based on query intent or guardrail blocked flag."""
    if state.get("blocked"):
        return "formatter_agent"
        
    intent = state.get("intent", "GENERAL")
    if intent in ["REVIEW_COUNT", "SUMMARY_TODAY", "SUMMARY_LATEST"]:
        return "data_agent"
        
    if intent in [
        "NEGATIVE_REVIEWS", 
        "POSITIVE_REVIEWS", 
        "ASPECT_ANALYSIS", 
        "EVIDENCE_QUOTES", 
        "REVIEW_REPLY"
    ]:
        return "rag_agent"
        
    if intent in ["HOTEL_ISSUES", "ACTION_RECOMMENDATION"]:
        return "issue_agent"
        
    if intent in ["COMPETITOR_LIST", "COMPETITOR_COMPARISON"]:
        return "competitor_agent"
        
    return "formatter_agent"


def build_multi_agent_graph() -> StateGraph:
    graph = StateGraph(AgentState)

    # 1. Add all MVP Agent Nodes (9 nodes total)
    graph.add_node("guardrail_agent", guardrail_agent)
    graph.add_node("intent_router_agent", intent_router_agent)
    graph.add_node("rag_agent", rag_agent)
    graph.add_node("data_agent", data_agent)
    graph.add_node("issue_agent", issue_agent)
    graph.add_node("competitor_agent", competitor_agent)
    graph.add_node("validation_agent", validation_agent)
    graph.add_node("formatter_agent", formatter_agent)
    graph.add_node("memory_agent", memory_agent)

    # 2. Configure entry point
    graph.set_entry_point("guardrail_agent")

    # 3. Add Edges & Conditional Routing
    # guardrail_agent goes to intent_router_agent linearly
    graph.add_edge("guardrail_agent", "intent_router_agent")

    # intent_router_agent routes dynamically by intent/block flag
    graph.add_conditional_edges(
        "intent_router_agent",
        route_by_intent,
        {
            "data_agent": "data_agent",
            "rag_agent": "rag_agent",
            "issue_agent": "issue_agent",
            "competitor_agent": "competitor_agent",
            "formatter_agent": "formatter_agent",
        }
    )

    # All specialized nodes merge back into validation
    graph.add_edge("data_agent", "validation_agent")
    graph.add_edge("rag_agent", "validation_agent")
    graph.add_edge("issue_agent", "validation_agent")
    graph.add_edge("competitor_agent", "validation_agent")

    # validation goes to formatter
    graph.add_edge("validation_agent", "formatter_agent")

    # formatter goes to memory to save session
    graph.add_edge("formatter_agent", "memory_agent")

    # memory_agent terminates the graph execution
    graph.add_edge("memory_agent", END)

    memory = MemorySaver()
    # Compile graph with MemorySaver checkpointer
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
        return await self.compiled_graph.astream(input, config=config, **kwargs)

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


multi_agent_graph = DefaultThreadConfiguredCompiledGraph(build_multi_agent_graph())
