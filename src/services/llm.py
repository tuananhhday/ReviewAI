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


def get_llm() -> Any:
    settings = get_settings()
    llms = []

    # 1. Primary OpenAI
    if settings.openai_api_key and not settings.openai_api_key.startswith("your-key-here"):
        llms.append(ChatOpenAI(
            model=settings.model_name,
            api_key=settings.openai_api_key,
            temperature=settings.llm_temperature,
        ))

    # 2. OpenRouter Fallback
    if settings.openrouter_api_key:
        llms.append(ChatOpenAI(
            model=settings.openrouter_model,
            api_key=settings.openrouter_api_key,
            base_url="https://openrouter.ai/api/v1",
            temperature=settings.llm_temperature,
            max_tokens=800,
        ))

    # 3. Gemini Fallback
    if settings.gemini_api_key:
        llms.append(ChatOpenAI(
            model=settings.gemini_model,
            api_key=settings.gemini_api_key,
            base_url="https://generativelanguage.googleapis.com/v1beta/openai/",
            temperature=settings.llm_temperature,
            max_tokens=800,
        ))

    # If no providers are configured, return default ChatOpenAI with empty key
    if not llms:
        return ChatOpenAI(
            model=settings.model_name,
            api_key="",
            temperature=settings.llm_temperature,
        )

    if len(llms) == 1:
        return llms[0]

    return FallbackLLM(llms)


def is_api_key_or_quota_error(e: Exception) -> bool:
    """Check if the given exception is due to API quota, invalid API key, or authentication issues."""
    err_str = str(e).lower()
    indicators = [
        "429", "quota", "401", "api_key", "forbidden", "403", 
        "unauthorized", "insufficient_quota", "rate_limit"
    ]
    return any(indicator in err_str for indicator in indicators)


