import os
from typing import Any
from langchain_openai import ChatOpenAI

from src.config import get_settings


class FallbackLLM:
    """A wrapper LLM that delegates invoke and with_structured_output to a sequence of LLM providers as fallbacks."""

    def __init__(self, llms: list):
        self.llms = llms

    def invoke(self, *args, **kwargs):
        last_exception = None
        for idx, llm in enumerate(self.llms):
            try:
                return llm.invoke(*args, **kwargs)
            except Exception as e:
                last_exception = e
                provider_name = getattr(llm, "base_url", "OpenAI")
                print(f"[FallbackLLM] Call failed on provider {provider_name} (index {idx}). Trying next provider... Error: {e}")
        if last_exception:
            raise last_exception

    async def ainvoke(self, *args, **kwargs):
        last_exception = None
        for idx, llm in enumerate(self.llms):
            try:
                return await llm.ainvoke(*args, **kwargs)
            except Exception as e:
                last_exception = e
                provider_name = getattr(llm, "base_url", "OpenAI")
                print(f"[FallbackLLM] Async call failed on provider {provider_name} (index {idx}). Trying next provider... Error: {e}")
        if last_exception:
            raise last_exception


    def with_structured_output(self, schema, *args, **kwargs):
        structured_llms = []
        for llm in self.llms:
            try:
                structured_llms.append(llm.with_structured_output(schema, *args, **kwargs))
            except Exception as e:
                print(f"[Warning] LLM provider does not support with_structured_output: {e}")
        if not structured_llms:
            raise ValueError("No LLM provider supports structured output.")
        return FallbackLLM(structured_llms)

    def bind_tools(self, tools, *args, **kwargs):
        bound_llms = []
        for llm in self.llms:
            try:
                bound_llms.append(llm.bind_tools(tools, *args, **kwargs))
            except Exception as e:
                print(f"[Warning] LLM provider does not support bind_tools: {e}")
        if not bound_llms:
            return self
        return FallbackLLM(bound_llms)


def get_llm(model_name: str = None, temperature: float = None) -> Any:
    settings = get_settings()
    
    selected_model = model_name or settings.model_name or "gpt-4o-mini"
    selected_temp = settings.llm_temperature if temperature is None else temperature
    
    llms = []
    
    # 1. Primary OpenAI API Key
    openai_key = settings.openai_api_key if settings.openai_api_key and not settings.openai_api_key.startswith("your-key-here") else os.environ.get("OPENAI_API_KEY", "")
    if openai_key:
        llms.append(
            ChatOpenAI(
                model=selected_model,
                api_key=openai_key,
                temperature=selected_temp,
                timeout=30.0,
                max_retries=0  # Fail fast to trigger fallback immediately
            )
        )
        
    # 2. Secondary OpenAI API Key (Review Mind key)
    secondary_key = os.environ.get("REVIEW_OPENAI_API_KEY", "")
    if secondary_key and secondary_key != openai_key:
        llms.append(
            ChatOpenAI(
                model=selected_model,
                api_key=secondary_key,
                temperature=selected_temp,
                timeout=30.0,
                max_retries=0
            )
        )
        
    # 3. OpenRouter Fallback
    openrouter_key = settings.openrouter_api_key or os.environ.get("OPENROUTER_API_KEY", "")
    if openrouter_key and not openrouter_key.startswith("your-key-here"):
        or_model = settings.openrouter_model or os.environ.get("OPENROUTER_MODEL") or "openai/gpt-4.1-nano"
        llms.append(
            ChatOpenAI(
                model=or_model,
                api_key=openrouter_key,
                base_url="https://openrouter.ai/api/v1",
                temperature=selected_temp,
                timeout=30.0,
                max_retries=0
            )
        )
        
    if not llms:
        # Fallback to default empty constructor so it reads from environment standard keys
        return ChatOpenAI(model=selected_model, temperature=selected_temp)
        
    if len(llms) > 1:
        return FallbackLLM(llms)
    return llms[0]


def is_api_key_or_quota_error(e: Exception) -> bool:
    """Check if the given exception is due to API quota, invalid API key, or authentication issues."""
    err_str = str(e).lower()
    indicators = [
        "429", "quota", "401", "api_key", "forbidden", "403", 
        "unauthorized", "insufficient_quota", "rate_limit"
    ]
    return any(indicator in err_str for indicator in indicators)


