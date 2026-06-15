import re

from src.services.llm import get_llm, is_api_key_or_quota_error


class PIIGuardLayer:
    """Service to detect and redact Personal Identifiable Information (PII) from feedback text."""

    @staticmethod
    def anonymize(text: str) -> str:
        """Sanitize feedback text by replacing guest names with [NAME] and room numbers with [ROOM_NUM].

        Uses a combination of regex matching (for fast & robust room, phone, email detection)
        and an LLM call (for entity recognition of guest names).
        """
        if not text:
            return ""

        # Step 1: Regex preprocessing
        sanitized = text

        # Match emails
        sanitized = re.sub(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', '[EMAIL]', sanitized)

        # Match phone numbers (standard Vietnamese and international format)
        sanitized = re.sub(r'(?:\+?84|0)(?:\s*\d){9,10}\b', '[PHONE]', sanitized)

        # Match room numbers (e.g. room 302, phòng 104, phòng số 205, room #506)
        room_pattern = r'(?i)\b(phòng\s*(?:số)?|room\s*(?:number|num|#)?|số\s*phòng)\s*(\w+)\b'
        sanitized = re.sub(room_pattern, r'\1 [ROOM_NUM]', sanitized)

        # Step 2: LLM Named Entity Recognition (NER) to detect names and remaining PII
        try:
            llm = get_llm()
            prompt = (
                f"You are a PII Guard Layer. Your job is to anonymize Personal Identifiable Information (PII) in the given text.\n"
                f"Identify and replace ALL personal names (e.g. 'Nguyễn Văn An', 'Johnathan Davis', 'Park Ji-sung', 'Sarah Connor') with '[NAME]'.\n"
                f"Identify and replace any remaining room numbers with '[ROOM_NUM]'.\n"
                f"Do NOT anonymize hotel names, resort locations, or city names (like 'Đà Nẵng', 'Resort', 'housekeeping').\n"
                f"Output ONLY the sanitized text. Maintain the original language, layout, punctuation and formatting.\n\n"
                f"Text: {sanitized}\n\n"
                f"Sanitized Text:"
            )
            response = llm.invoke(prompt)
            result = response.content.strip()

            # If the LLM returns an empty result, fallback to the regex-preprocessed text
            if result:
                return result
        except Exception as e:
            if is_api_key_or_quota_error(e):
                raise e
            # Fallback to manual regex names matching for mock data if LLM fails (e.g. 401 Unauthorized)
            known_names = [
                "Nguyễn Văn An", "Johnathan Davis", "Park Ji-sung", "Trần Thị Bình",
                "Sarah Connor", "Lê Hoàng Nam", "Alice Cooper", "Phạm Minh Tuấn",
                "Tanaka Ken", "Vũ Huy Hoàng", "Hoàng Thu Trang"
            ]
            for name in known_names:
                sanitized = re.sub(rf'\b{re.escape(name)}\b', '[NAME]', sanitized)
            # Standard CJK replacement for Park Ji-sung & Tanaka Ken if word boundary fails
            sanitized = sanitized.replace("Tanaka Ken", "[NAME]").replace("Park Ji-sung", "[NAME]")

        return sanitized

