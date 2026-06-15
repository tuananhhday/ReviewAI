#!/usr/bin/env python
# -*- coding: utf-8 -*-

import os
import sys
import json
from dotenv import load_dotenv

# Ensure the root directory is on the path so we can import src modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Load environment variables from .env
load_dotenv()

from src.utils.mock_data import MOCK_FEEDBACKS
from src.services.ingestion import IngestionService
from src.services.pii_guard import PIIGuardLayer
from src.services.sentiment_analyzer import SentimentAnalyzer
from src.services.error_clustering import ErrorClusteringService
from src.services.responder import SmartResponder

def reload_env_settings():
    """Clear config cache and reload environment variables from .env file."""
    from src.config import get_settings
    get_settings.cache_clear()
    load_dotenv(override=True)

def wait_and_retry_on_api_error(action_fn, error_context=""):
    """
    Executes action_fn. If an API Key error (429/401) is caught, 
    prompts the user to update .env and retries the action.
    """
    while True:
        try:
            return action_fn()
        except Exception as e:
            err_str = str(e)
            # Detect 429 (quota) or 401 (invalid key) or 403 (forbidden)
            if "429" in err_str or "quota" in err_str or "401" in err_str or "api_key" in err_str or "Forbidden" in err_str:
                print(f"\n[⚠️ LỖI DỊCH VỤ AI] {error_context}")
                print(f"Chi tiết lỗi: {err_str}")
                print(">>> Nguyên nhân: Tài khoản OpenAI của bạn hết quota (429) hoặc API Key bị sai/hết hạn (401).")
                print(">>> HÀNH ĐỘNG CỦA BẠN:")
                print("    1. Mở file `.env` ở thư mục gốc của dự án.")
                print("    2. Cập nhật `OPENAI_API_KEY` bằng một key mới còn số dư.")
                print("    3. Lưu file `.env` lại.")
                print("    4. Quay lại đây và nhấn Enter để hệ thống nạp lại key mới và tiếp tục chạy.")
                input("\n[Nhấn Enter sau khi đã sửa và lưu file .env...]")
                reload_env_settings()
                print(">>> Đã nạp lại API Key mới từ file .env. Đang thử lại tác vụ...\n")
            else:
                # Other error, raise it
                raise e

def run_demo():
    print("=" * 80)
    print("               HOTEL FEEDBACK AI SYSTEM - END-TO-END DEMO")
    print("=" * 80)
    
    # Check OpenAI API Key
    openai_key = os.getenv("OPENAI_API_KEY", "")
    if not openai_key or "your-key-here" in openai_key:
        print("[WARNING] Please configure a valid OPENAI_API_KEY in your .env file.")
        print("We will attempt to run, but LLM calls may fail. Fallbacks will be activated.")
        print("-" * 80)

    # List of processed feedbacks with errors
    negative_feedbacks_with_errors = []

    print(f"\n>>> BƯỚC 1-3: XỬ LÝ ĐẦU VÀO, ẨN DANH HÓA PII & PHÂN TÍCH CẢM XÚC KHÍA CẠNH (ABSA)")
    print(f"Tổng số feedbacks mẫu: {len(MOCK_FEEDBACKS)}\n")
    
    input("[Nhấn Enter để BẮT ĐẦU xử lý feedbacks...]")
    print()

    for fb in MOCK_FEEDBACKS:
        print(f"--- [Đang xử lý] Feedback {fb['id']} (Khách: {fb['guest_name']}, Phòng: {fb['room_number']}) ---")
        
        # 1. Ingestion & Lang Detection
        normalized_text = IngestionService.normalize_text(fb["feedback_text"])
        lang_info = IngestionService.detect_language(normalized_text)
        print(f"  [Ingestion] Ngôn ngữ: {lang_info['language_name']} ({lang_info['language_code']})")

        # 2. PII Guard Layer (Can throw 429/401 due to NER LLM)
        sanitized_text = wait_and_retry_on_api_error(
            lambda: PIIGuardLayer.anonymize(fb["feedback_text"]),
            error_context=f"Ẩn danh hóa PII cho feedback {fb['id']}"
        )
        print(f"  [PII Sanitized]: \"{sanitized_text}\"")

        # 3. ABSA (Can throw 429/401 due to Structured LLM)
        absa_result = wait_and_retry_on_api_error(
            lambda: SentimentAnalyzer.analyze(sanitized_text),
            error_context=f"Phân tích cảm xúc ABSA cho feedback {fb['id']}"
        )
        
        # Collect aspects with negative sentiments
        neg_aspects = []
        for aspect_name in ["room_quality", "dining", "service", "cleanliness", "location", "pricing", "facilities", "staff_attitude"]:
            aspect_detail = getattr(absa_result, aspect_name)
            if aspect_detail and aspect_detail.sentiment == "Negative":
                neg_aspects.append(f"{aspect_name} ({aspect_detail.evidence})")

        if neg_aspects:
            print(f"  [ABSA - Cảnh báo tiêu cực]: {', '.join(neg_aspects)}")
            
            # 4. Operational Error Extraction & Impact Scoring
            error_info = wait_and_retry_on_api_error(
                lambda: ErrorClusteringService.extract_error(sanitized_text),
                error_context=f"Trích xuất lỗi vận hành cho feedback {fb['id']}"
            )
            if error_info and error_info.has_error:
                print(f"  [Lỗi vận hành]: \"{error_info.error_description}\" | Điểm tác động: {error_info.impact_score}/5")
                negative_feedbacks_with_errors.append({
                    "feedback_id": fb["id"],
                    "guest_name_masked": "[NAME]",
                    "original_text": fb["feedback_text"],
                    "sanitized_text": sanitized_text,
                    "language": lang_info["language_code"],
                    "error_description": error_info.error_description,
                    "impact_score": error_info.impact_score,
                    "neg_aspects": neg_aspects
                })
        else:
            print("  [ABSA - Tích cực/Trung tính]: Không phát hiện khía cạnh tiêu cực.")
        print()

    print("=" * 80)
    print(f"\n>>> BƯỚC 4: GOM CỤM LỖI VẬN HÀNH & TÍNH TOÁN ĐỘ ƯU TIÊN (PRIORITY MATH)")
    print(f"Số lượng lỗi vận hành tiêu cực tìm thấy: {len(negative_feedbacks_with_errors)}\n")
    
    input("[Nhấn Enter để BẮT ĐẦU gom cụm lỗi (DBSCAN + Priority Math)...]")
    print()

    # Run clustering (eps=0.25 -> similarity threshold >= 0.75)
    clusters = wait_and_retry_on_api_error(
        lambda: ErrorClusteringService.cluster_errors(negative_feedbacks_with_errors, eps=0.25),
        error_context="Gom cụm lỗi bằng thuật toán DBSCAN và Embeddings"
    )

    print("-" * 80)
    print(f"{'Cụm lỗi':<30} | {'Tần suất (F)':<12} | {'Tác động TB (I)':<15} | {'Điểm ưu tiên (P)':<15}")
    print("-" * 80)
    for idx, c in enumerate(clusters):
        print(f"{c['cluster_name'][:30]:<30} | {c['frequency']:<12} | {c['average_impact']:<15} | {c['priority_score']:<15}")
    print("-" * 80)

    # Detail of each cluster
    print("\nChi tiết các cụm lỗi vận hành phát hiện được:")
    for idx, c in enumerate(clusters):
        print(f"\n[CỤM #{idx+1}] Chủ đề: {c['cluster_name']} (Điểm ưu tiên: {c['priority_score']})")
        for item in c["items"]:
            print(f"  - [{item['feedback_id']}] Lỗi trích xuất: \"{item['error_description']}\" | Tác động: {item['impact_score']}/5")
            print(f"    Chi tiết: \"{item['sanitized_text']}\"")

    print("\n" + "=" * 80)
    print("\n>>> BƯỚC 5: SINH PHẢN HỒI TỰ ĐỘNG & KIỂM CHỨNG RÀO CẢN TÀI CHÍNH (GUARDRAILS)")
    
    input("[Nhấn Enter để BẮT ĐẦU chạy sinh phản hồi và test màng lọc Guardrails...]")
    print()

    # 5. Generate Safe Responses for some negative feedbacks
    if negative_feedbacks_with_errors:
        test_fb = negative_feedbacks_with_errors[0]
        print(f"\n[Test Sinh Phản Hồi thực tế cho {test_fb['feedback_id']}]:")
        print(f"Văn bản ẩn danh: \"{test_fb['sanitized_text']}\"")
        
        response = wait_and_retry_on_api_error(
            lambda: SmartResponder.generate_response(
                sanitized_text=test_fb["sanitized_text"],
                detected_lang=test_fb["language"],
                errors_summary=test_fb["error_description"]
            ),
            error_context=f"Sinh phản hồi tự động cho {test_fb['feedback_id']}"
        )
        print(f"Phản hồi AI sinh ra (An toàn):")
        print(f"\"\"\"\n{response}\n\"\"\"")
        
        # Test verification layer directly by injecting a violating string
        print(f"\n[Test Màng lọc Guardrail (Thử bơm từ khóa đền bù vi phạm)]:")
        violating_text = "Chào bạn, chúng tôi rất xin lỗi và xin tặng bạn một voucher giảm giá 50% cùng dịch vụ nâng hạng phòng miễn phí để đền bù."
        print(f"Bản nháp vi phạm giả định: \"{violating_text}\"")
        
        is_safe = SmartResponder.verify_response(violating_text)
        print(f"Kết quả kiểm tra màng lọc (Safe?): {is_safe}")
        
        if not is_safe:
            print("[Hành động]: Phát hiện vi phạm! Tiến hành sửa chữa hoặc dùng template an toàn...")
            # Run the recovery fallback
            recovered_text = SmartResponder.SAFE_TEMPLATES["vi"]
            print(f"Bản phản hồi an toàn thay thế:")
            print(f"\"\"\"\n{recovered_text}\n\"\"\"")

    print("\n" + "=" * 80)
    print("                     HOÀN THÀNH CHƯƠNG TRÌNH KIỂM THỬ DEMO")
    print("=" * 80)

if __name__ == "__main__":
    run_demo()
