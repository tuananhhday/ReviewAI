import re
import unicodedata

from src.services.llm import get_llm, is_api_key_or_quota_error


class IngestionService:
    """Service to ingest, normalize, and detect the language of incoming customer feedback."""

    @staticmethod
    def normalize_text(text: str) -> str:
        """Standardize text by removing extra whitespaces and converting to Unicode NFC form."""
        if not text:
            return ""
        # Convert to Unicode NFC form (standard for Vietnamese character encoding)
        text = unicodedata.normalize('NFC', text)
        # Replace multiple spaces/newlines with a single space/newline
        text = re.sub(r'\s+', ' ', text)
        return text.strip()

    @staticmethod
    def detect_language(text: str) -> dict:
        """Detect language using regex fast-path rules and LLM fallback.

        Returns:
            dict: {"language_code": str, "language_name": str}
        """
        normalized = IngestionService.normalize_text(text)
        if not normalized:
            return {"language_code": "unknown", "language_name": "Unknown"}

        # Fast path 1: Korean characters
        if re.search(r'[\uac00-\ud7a3]+', normalized):
            return {"language_code": "ko", "language_name": "Korean"}

        # Fast path 2: Japanese characters (Hiragana / Katakana / Kanji helper)
        if re.search(r'[\u3040-\u309f\u30a0-\u30ff\uff66-\uff9f]+', normalized):
            return {"language_code": "ja", "language_name": "Japanese"}

        # Fast path 3: Vietnamese accented characters
        vi_pattern = (
            r'[áàảãạăắằẳẵặâấầẩẫậéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵđ'
            r'ÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰÝỲỶỸỴĐ]'
        )
        if re.search(vi_pattern, normalized):
            return {"language_code": "vi", "language_name": "Vietnamese"}

        # Fast path 4: Basic English check (Only ASCII words, spaces, and standard punctuation)
        # We also check if it contains common English words to avoid false positives on basic ASCII
        common_en_words = r'\b(the|and|a|of|to|is|in|it|you|that|he|was|for|on|are|as|with|his|they|I|at|be|this|have|from|or|one|had|by|word|but|not|what|all|were|we|when|your|can|said|there|use|an|each|which|she|do|how|their|if|will|up|other|about|out|many|then|them|these|so|some|her|would|make|like|him|into|time|has|look|two|more|write|go|see|number|no|way|could|people|my|than|first|water|been|call|who|its|now|find|long|down|day|did|get|come|made|may|part)\b'
        is_ascii = all(ord(char) < 128 for char in normalized)
        if is_ascii and re.search(common_en_words, normalized, re.IGNORECASE):
            return {"language_code": "en", "language_name": "English"}

        # Fallback to LLM for ambiguous cases
        try:
            llm = get_llm()
            prompt = (
                f"Identify the language of the following text. "
                f"Respond ONLY with a JSON object containing the keys 'language_code' (ISO 639-1 code like 'vi', 'en', 'ko', 'ja', 'fr', 'zh') "
                f"and 'language_name' (e.g. 'Vietnamese', 'English', 'Korean', 'Japanese', 'French', 'Chinese').\n\n"
                f"Text: {normalized}\n\n"
                f"JSON:"
            )
            response = llm.invoke(prompt)
            content = response.content.strip()

            # Extract JSON from potential markdown code blocks
            json_match = re.search(r'\{.*\}', content, re.DOTALL)
            if json_match:
                import json
                result = json.loads(json_match.group(0))
                return {
                    "language_code": result.get("language_code", "unknown").lower(),
                    "language_name": result.get("language_name", "Unknown")
                }
        except Exception as e:
            if is_api_key_or_quota_error(e):
                raise e
            # Silence error and return basic default fallback
            pass

        return {"language_code": "en", "language_name": "English"}
