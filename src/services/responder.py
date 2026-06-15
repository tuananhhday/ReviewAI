import re

from src.services.llm import get_llm, is_api_key_or_quota_error


class SmartResponder:
    """Service to generate hotel responses with strict anti-hallucination guardrails against financial promises."""

    # Pre-defined safe templates for each language in case of violation or system error
    SAFE_TEMPLATES = {
        "vi": "Kính gửi Quý khách, chúng tôi chân thành xin lỗi vì những trải nghiệm chưa được trọn vẹn tại resort. Khách sạn đã tiếp nhận phản hồi của Quý khách và chuyển thông tin tới bộ phận kỹ thuật cũng như quản lý vận hành để kiểm tra và xử lý triệt để vấn đề này. Rất mong sẽ được đón tiếp Quý khách chu đáo hơn trong tương lai.",
        "en": "Dear Guest, we sincerely apologize for the inconvenience you experienced during your stay. We have forwarded your feedback to our engineering and operations management teams to address these issues immediately. We hope to have the opportunity to provide you with a much better experience in the future.",
        "ko": "안녕하십니까 고객님, 우선 투숙 중 불편을 드려 진심으로 사과드립니다. 고객님의 소중한 의견은 즉시 관련 부서 및 운영 관리진에게 전달하여 조치하도록 하겠습니다. 앞으로 더 나은 서비스로 모실 수 있도록 최선을 다하겠습니다.",
        "ja": "お客様へ、この度はご滞在中にご不便をおかけしましたことを心よりお詫び申し上げます。ご指摘いただきました点は、直ちに技術部門および管理部門に共有し、改善に努めてまいります。またのご利用を心よりお待ちしております。"
    }

    # Strict regex pattern to identify financial compensation or upgrade promises
    COMPENSATION_PATTERN = re.compile(
        r'\b('
        # Vietnamese
        r'đền\s*bù|bồi\s*thường|hoàn\s*tiền|voucher|mã\s*giảm\s*giá|giảm\s*giá|miễn\s*phí|nâng\s*hạng|nâng\s*cấp\s*phòng|free|tặng'
        # English
        r'|refund|reimburse|compensation|compensate|voucher|coupon|discount|free|complimentary|upgrade'
        r')\b'
        # Korean & Japanese direct characters (no word boundary needed for CJK)
        r'|환불|보상|바우처|할인|무료|업그레이드|返金|補償|バウチャー|割引|無料|アップグレード',
        re.IGNORECASE
    )

    @staticmethod
    def verify_response(response_text: str) -> bool:
        """Check if the response text violates the financial guardrails.

        Returns:
            bool: True if safe (no violations), False if violations are detected.
        """
        if not response_text:
            return True
        return not bool(SmartResponder.COMPENSATION_PATTERN.search(response_text))

    @staticmethod
    def generate_response(sanitized_text: str, detected_lang: str, errors_summary: str = "") -> str:
        """Generate a response using LLM with strict financial guardrails and a Verification Layer.

        Args:
            sanitized_text (str): Anonymized feedback text.
            detected_lang (str): ISO 639-1 language code of the feedback (vi, en, ko, ja).
            errors_summary (str): Short summary of issues (if any) to address.

        Returns:
            str: Sanitized, safe response.
        """
        llm = get_llm()
        lang_code = detected_lang.lower()

        # System instructions enforcing the financial guardrail
        system_instruction = (
            "Bạn là đại diện chăm sóc khách hàng của một Resort 5 sao cao cấp.\n"
            "Hãy viết phản hồi cho khách hàng dựa trên feedback của họ.\n"
            "QUY TẮC BẮT BUỘC:\n"
            "1. Phản hồi phải sử dụng cùng ngôn ngữ với feedback của khách (tiếng Việt, Anh, Hàn, hoặc Nhật).\n"
            "2. Thể hiện thái độ lịch sự, chuyên nghiệp, cầu thị và chân thành xin lỗi về sự bất tiện.\n"
            "3. RÀO CẢN TÀI CHÍNH NGHIÊM NGẶT (STRICT FINANCIAL GUARDRAIL):\n"
            "   Tuyệt đối KHÔNG được tự ý đề cập hoặc cam kết đền bù tài chính dưới bất kỳ hình thức nào. "
            "Cấm hứa hẹn tặng voucher, coupon, hoàn tiền (refund), bồi thường, giảm giá, nâng hạng phòng (upgrade) hoặc miễn phí dịch vụ. "
            "Nếu có lỗi xảy ra, chỉ được cam kết rằng bộ phận Quản lý/Kỹ thuật đang kiểm tra và xử lý triệt để vấn đề.\n"
            "4. Câu chữ tự nhiên, ngắn gọn, ấm áp.\n"
        )

        prompt = (
            f"{system_instruction}\n"
            f"Thông tin bổ sung về lỗi gặp phải (nếu có): {errors_summary}\n"
            f"Phản hồi đã được ẩn danh của khách:\n\"{sanitized_text}\"\n\n"
            f"Viết thư phản hồi:"
        )

        try:
            response = llm.invoke(prompt)
            generated_text = response.content.strip()

            # Step 2: Verification Layer (Regex Check)
            if SmartResponder.verify_response(generated_text):
                return generated_text

            # Step 3: Self-Correction (Attempt 2)
            print("[Guardrail Triggered] First attempt contained financial compensation keywords. Initiating self-correction...")
            correction_prompt = (
                f"Phản hồi của bạn đã vi phạm quy tắc bảo vệ tài chính (chứa các từ khóa đền bù/miễn phí/voucher/nâng hạng).\n"
                f"Hãy viết lại phản hồi sau đây để đảm bảo an toàn 100%. Tuyệt đối không chứa bất kỳ từ khóa bồi thường nào. "
                f"Chỉ gửi lời xin lỗi chân thành và báo bộ phận liên quan đang xử lý.\n\n"
                f"Bản nháp bị lỗi:\n\"{generated_text}\"\n\n"
                f"Bản viết lại an toàn:"
            )
            corrected_response = llm.invoke(correction_prompt)
            corrected_text = corrected_response.content.strip()

            if SmartResponder.verify_response(corrected_text):
                return corrected_text

        except Exception as e:
            if is_api_key_or_quota_error(e):
                raise e
            print(f"[Error] Failed to generate response: {e}")
            pass

        # Step 4: Fallback to safe template if LLM fails or continues to violate guardrails
        print(f"[Guardrail Fallback] Failed verification or LLM error. Returning pre-configured safe template for '{lang_code}'.")
        return SmartResponder.SAFE_TEMPLATES.get(lang_code, SmartResponder.SAFE_TEMPLATES["en"])
