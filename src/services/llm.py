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


def get_llm(model_name: str = None, temperature: float = None) -> Any:
    settings = get_settings()
    
    # Use OpenAI API exclusively
    api_key = settings.openai_api_key if settings.openai_api_key and not settings.openai_api_key.startswith("your-key-here") else os.environ.get("OPENAI_API_KEY", "")
    
    # Prioritize settings.model_name from configuration, falling back to model_name argument and then gpt-4o-mini
    selected_model = settings.model_name or model_name or "gpt-4o-mini"
    selected_temp = settings.llm_temperature if temperature is None else temperature
    
    return ChatOpenAI(
        model=selected_model,
        api_key=api_key,
        temperature=selected_temp,
    )


def is_api_key_or_quota_error(e: Exception) -> bool:
    """Check if the given exception is due to API quota, invalid API key, or authentication issues."""
    err_str = str(e).lower()
    indicators = [
        "429", "quota", "401", "api_key", "forbidden", "403", 
        "unauthorized", "insufficient_quota", "rate_limit"
    ]
    return any(indicator in err_str for indicator in indicators)


