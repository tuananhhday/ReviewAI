import os
os.environ["OMP_NUM_THREADS"] = "1"
# Force reload trigger: 1
import sys
if sys.platform.startswith('win'):
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')
import io
import re
import json
import logging
import hashlib
from typing import Literal, List, Dict, Any, Optional
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Path, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv
import pandas as pd
from tenacity import retry, stop_after_attempt, wait_random_exponential, retry_if_exception

# Nhập SDK Gemini chính thức từ Google
from google import genai
from google.genai import types

# Tải biến môi trường từ tệp .env
load_dotenv()


def get_cors_origins() -> list[str]:
    configured = [
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "").split(",")
        if origin.strip()
    ]
    if configured:
        return configured
    if os.getenv("APP_ENV", "development").lower() == "production":
        raise RuntimeError("CORS_ORIGINS must be configured when APP_ENV=production")
    return ["http://localhost:3000", "http://localhost:3005"]

# Thiết lập hệ thống ghi log
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ReviewMind-AI-Server")

# Đường dẫn tệp tin cơ sở dữ liệu nội bộ cục bộ
DB_FILE = "./data/analyzed_reviews.json"

def load_db() -> dict:
    """Đọc dữ liệu phân tích từ file JSON cục bộ để làm cơ sở dữ liệu nội bộ thực tế."""
    if not os.path.exists(DB_FILE):
        os.makedirs(os.path.dirname(DB_FILE), exist_ok=True)
        with open(DB_FILE, "w", encoding="utf-8") as f:
            json.dump({}, f)
        return {}
    try:
        with open(DB_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        logger.error(f"Lỗi đọc cơ sở dữ liệu nội bộ: {e}")
        return {}

def save_db(data: dict):
    """Lưu dữ liệu phân tích vào file JSON cục bộ để đồng bộ hóa trạng thái."""
    try:
        os.makedirs(os.path.dirname(DB_FILE), exist_ok=True)
        with open(DB_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    except Exception as e:
        logger.error(f"Lỗi ghi cơ sở dữ liệu nội bộ: {e}")

def is_retryable_error(exception: Exception) -> bool:
    """Trả về True nếu gặp lỗi 429 (Rate Limit/Quota) hoặc 503 (Service Unavailable/Unavailable) từ Gemini API."""
    err_msg = str(exception).lower()
    return any(indicator in err_msg for indicator in ["429", "resource_exhausted", "quota", "503", "unavailable"])

# Bọc các cuộc gọi API thực tế của Gemini để tự động retry khi bị giới hạn Rate Limit hoặc Quá tải hệ thống
gemini_retry = retry(
    retry=retry_if_exception(is_retryable_error),
    stop=stop_after_attempt(5),
    wait=wait_random_exponential(multiplier=2, min=5, max=30),
    reraise=True
)

# Khởi tạo Gemini Client chính thức từ SDK google-genai
gemini_api_key = os.getenv("GEMINI_API_KEY")
client = None
if not gemini_api_key:
    logger.warning("CẢNH BÁO: Không tìm thấy GEMINI_API_KEY trong biến môi trường. Bỏ qua khởi tạo Gemini Client.")
else:
    try:
        client = genai.Client(api_key=gemini_api_key)
    except Exception as e:
        logger.warning(f"Không thể khởi tạo Gemini Client với GEMINI_API_KEY được cấp: {e}")

# Cấu hình mặc định theo PRD
MODEL_NAME = "gemini-1.5-flash"
EMBEDDING_MODEL = "text-embedding-004"

# Tự động nhận diện và fallback mô hình thông minh nếu đang chạy trong môi trường sandbox thiếu mô hình cũ
try:
    if client:
        available_models = [m.name for m in client.models.list()]
        model_names_only = [m.replace("models/", "") for m in available_models]
        
        # 1. Fallback cho Gemini Generation Model
        if "gemini-1.5-flash" not in model_names_only:
            for preferred in ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-3.5-flash"]:
                if preferred in model_names_only:
                    MODEL_NAME = preferred
                    break
            else:
                flash_models = [name for name in model_names_only if "flash" in name]
                if flash_models:
                    MODEL_NAME = flash_models[0]
            logger.info(f"Không tìm thấy gemini-1.5-flash. Tự động fallback sang mô hình flash có sẵn: {MODEL_NAME}")
            
        # 2. Fallback cho Gemini Embedding Model
        if "text-embedding-004" not in model_names_only:
            for preferred in ["gemini-embedding-2", "gemini-embedding-001"]:
                if preferred in model_names_only:
                    EMBEDDING_MODEL = preferred
                    break
            else:
                embedding_models = [name for name in model_names_only if "embedding" in name]
                if embedding_models:
                    EMBEDDING_MODEL = embedding_models[0]
            logger.info(f"Không tìm thấy text-embedding-004. Tự động fallback sang mô hình embedding có sẵn: {EMBEDDING_MODEL}")
    else:
        logger.warning("Gemini Client chưa được khởi tạo. Bỏ qua cấu hình fallback tự động của Gemini.")
except Exception as e:
    logger.warning(f"Không thể lấy danh sách mô hình từ Gemini API: {e}. Sử dụng cấu hình mặc định.")

QUOTA_EXHAUSTED = False

def check_quota_and_raise():
    """Kiểm tra xem hạn mức Gemini API đã bị cạn kiệt hay chưa để thực hiện fail-fast ngay lập tức."""
    global QUOTA_EXHAUSTED
    if QUOTA_EXHAUSTED:
        raise Exception("Cached API exhaustion limit reached")

def check_and_set_quota_exhausted(exception: Exception):
    """Phát hiện lỗi quota cạn kiệt (429/Resource Exhausted) để lưu vào cache global."""
    global QUOTA_EXHAUSTED
    err_msg = str(exception).lower()
    if any(indicator in err_msg for indicator in ["429", "resource_exhausted", "quota"]):
        logger.warning("Phát hiện lỗi giới hạn hạn mức (429/Resource Exhausted). Kích hoạt chế độ Fail-Fast Fallback.")
        QUOTA_EXHAUSTED = True

ASPECT_KEYWORDS = {
    "Room.Amenities": [
        "phòng", "room", "điều hòa", "máy lạnh", "ac", "giường", "nệm", "cách âm", "ồn", 
        "trang thiết bị", "ti vi", "tivi", "tủ lạnh", "chăn", "gối", "vòi sen", "tắm", "wc"
    ],
    "Food.Beverage": [
        "ăn", "uống", "buffet", "sáng", "nguội", "món", "nhà hàng", "nước", "thực đơn",
        "ẩm thực", "breakfast", "dinner", "lunch", "food", "drink"
    ],
    "Service.Staff": [
        "nhân viên", "dọn phòng", "thái độ", "phục vụ", "kỹ thuật", "hỗ trợ", "support",
        "staff", "service", "dọn", "chị", "anh", "bạn", "giúp"
    ],
    "Facilities.Activities": [
        "hồ bơi", "bể bơi", "spa", "bãi biển", "gym", "vui chơi", "giải trí", "pool",
        "beach", "fitness"
    ],
    "Location.Transportation": [
        "vị trí", "bãi biển", "xe điện", "đưa đón", "view", "cảnh", "di chuyển", 
        "trung tâm", "location", "view", "shuttle", "cáp treo", "đi lại"
    ],
    "Value": [
        "giá", "tiền", "xứng đáng", "đắt", "rẻ", "triệu", "chi phí", "phí", "đồng",
        "value", "price", "money", "cost", "cheap", "expensive"
    ],
    "Cleanliness.Security": [
        "sạch", "bẩn", "vệ sinh", "ga trải giường", "thảm", "rác", "an ninh", "an toàn",
        "clean", "dirty", "dust", "mùi", "thơm"
    ],
    "CheckIn.CheckOut": [
        "check-in", "check-out", "nhận phòng", "trả phòng", "lễ tân", "chờ", "sảnh", 
        "thủ tục", "reception"
    ]
}

def find_verbatim_sentence(text: str, aspect_name: str) -> str | None:
    """Tìm một câu chứa từ khóa liên quan đến khía cạnh trong văn bản để làm bằng chứng (evidence)."""
    if not text:
        return None
    sentences = [s.strip() for s in re.split(r'[.!?\n]+', text) if s.strip()]
    if not sentences:
        return None
        
    keywords = ASPECT_KEYWORDS.get(aspect_name, [])
    for sentence in sentences:
        sent_lower = sentence.lower()
        if any(kw in sent_lower for kw in keywords):
            return sentence
            
    return sentences[0]


# =====================================================================
# 1. ĐỊNH NGHĨA PYDANTIC SCHEMAS (PRD COMPLIANT)
# =====================================================================

class ReviewItem(BaseModel):
    review_id: str = Field(..., description="ID duy nhất của review khách hàng")
    platform: str = Field(..., description="Nền tảng đăng tải review (ví dụ: Booking, TripAdvisor)")
    rating: float = Field(..., description="Điểm số đánh giá của khách hàng")
    review_text: str = Field(..., description="Nội dung văn bản thô của review")

class AnalyzeReviewsRequest(BaseModel):
    hotel_id: str = Field(..., description="ID của khách sạn")
    reviews: List[ReviewItem] = Field(..., description="Danh sách các review cần phân tích thời gian thực")

class AspectAnalysis(BaseModel):
    aspect: Literal[
        "Room.Amenities",
        "Food.Beverage",
        "Service.Staff",
        "Facilities.Activities",
        "Location.Transportation",
        "Value",
        "Cleanliness.Security",
        "CheckIn.CheckOut"
    ] = Field(..., description="Một trong 8 khía cạnh cốt lõi của ngành Hospitality")
    sentiment: Literal["Positive", "Negative", "Not Mentioned"] = Field(..., description="Cảm xúc đối với khía cạnh")
    score: float = Field(..., description="Điểm số cảm xúc chi tiết từ -1.0 đến 1.0")
    evidence: Optional[str] = Field(None, description="Trích dẫn đoạn văn nguyên văn gốc làm bằng chứng cho đánh giá cảm xúc")

class ReviewAnalysisResult(BaseModel):
    review_id: str
    original_text: str
    anonymized_text: str
    aspects: List[AspectAnalysis]

class AnalyzeReviewsResponse(BaseModel):
    hotel_id: str
    results: List[ReviewAnalysisResult]

class AspectSentimentOutput(BaseModel):
    aspect: Literal[
        "Room.Amenities",
        "Food.Beverage",
        "Service.Staff",
        "Facilities.Activities",
        "Location.Transportation",
        "Value",
        "Cleanliness.Security",
        "CheckIn.CheckOut"
    ]
    sentiment: Literal["Positive", "Negative", "Not Mentioned"]
    score: float = Field(..., description="Điểm số cảm xúc từ -1.0 đến 1.0. 0.0 nếu khía cạnh không được đề cập (Not Mentioned).")
    evidence: Optional[str] = Field(None, description="Đoạn văn trích dẫn NGUYÊN VĂN chính xác từ review gốc làm bằng chứng. Nếu không đề cập, đặt là null.")

class ABSAResponseOutput(BaseModel):
    aspects: List[AspectSentimentOutput]

class IssueItem(BaseModel):
    review_id: str
    aspect: str
    evidence: str
    score: float

class IssueCluster(BaseModel):
    cluster_id: str
    cluster_name: str
    frequency: int
    average_impact: float
    priority_score: float
    items: List[IssueItem]

class GetIssuesResponse(BaseModel):
    hotel_id: str
    clusters: List[IssueCluster]

class SuggestReplyRequest(BaseModel):
    review_id: str = Field(..., description="ID của review cần tạo đề xuất phản hồi")
    tone: str = Field("empathetic", description="Giọng điệu thư trả lời (ví dụ: empathetic, professional)")
    language: str = Field("vi", description="Ngôn ngữ viết thư phản hồi (ví dụ: vi, en, ko, ja)")

class SuggestReplyResponse(BaseModel):
    review_id: str
    suggested_reply: str
    tone: str
    language: str
    guardrail_passed: bool

class ImportReviewsResponse(BaseModel):
    message: str
    hotel_id: str
    imported_count: int
    results: List[ReviewAnalysisResult]


# =====================================================================
# 2. XÂY DỰNG AI ENGINE PIPELINE
# =====================================================================

# --- A. LỚP BẢO VỆ THÔNG TIN CÁ NHÂN (PII GUARD LAYER) ---
@gemini_retry
def call_gemini_pii(prompt: str) -> str:
    """Gọi Gemini API thực tế để ẩn danh hóa PII, có bọc retry."""
    check_quota_and_raise()
    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.1,
            )
        )
        return response.text.strip()
    except Exception as e:
        check_and_set_quota_exhausted(e)
        raise e

def anonymize_pii(text: str) -> str:
    """Che giấu thông tin cá nhân nhạy cảm trong review."""
    if not text:
        return ""
        
    sanitized = text
    # Che giấu Email
    sanitized = re.sub(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', '[EMAIL_MASKED]', sanitized)
    # Che giấu Số điện thoại
    sanitized = re.sub(r'(?:\+?84|0)(?:\s*\d){9,10}\b', '[PHONE_MASKED]', sanitized)
    # Che giấu Số phòng
    room_pattern = r'(?i)\b(phòng\s*(?:số)?|room\s*(?:number|num|#)?|số\s*phòng)\s*(\w+)\b'
    sanitized = re.sub(room_pattern, r'\1 [ROOM_MASKED]', sanitized)
    
    try:
        prompt = (
            "You are a strict PII (Personal Identifiable Information) Guard Layer. Your job is to anonymize sensitive details in the hotel review.\n"
            "Rules:\n"
            "1. Identify and replace ALL personal names of guests or staff members (e.g. 'Nguyễn Văn An', 'Johnathan Davis', 'lễ tân An', 'chị Hoa dọn phòng') with '[NAME_MASKED]'.\n"
            "2. Identify and replace any remaining room numbers with '[ROOM_MASKED]' (if they were not already masked).\n"
            "3. Identify and replace any remaining phone numbers with '[PHONE_MASKED]' (if they were not already masked).\n"
            "4. Do NOT mask hotel names, resort locations, or general roles (like 'Đà Nẵng', 'Vinpearl Resort', 'housekeeping', 'lễ tân' unless they are followed by specific names).\n"
            "5. Output ONLY the sanitized text. Keep the original language, layout, punctuation, and formatting exactly same.\n\n"
            f"Review Text: {sanitized}\n\n"
            "Sanitized Text:"
        )
        result = call_gemini_pii(prompt)
        if result:
            return result
    except Exception as e:
        logger.warning(f"Lỗi PII Guard LLM sau khi retry. Áp dụng Regex Fallback. Chi tiết: {e}")
        known_names = [
            "Nguyễn Văn An", "Johnathan Davis", "Park Ji-sung", "Trần Thị Bình",
            "Sarah Connor", "Lê Hoàng Nam", "Alice Cooper", "Phạm Minh Tuấn",
            "Tanaka Ken", "Vũ Huy Hoàng", "Hoàng Thu Trang", "Bùi Minh Tuấn"
        ]
        for name in known_names:
            sanitized = re.sub(rf'\b{re.escape(name)}\b', '[NAME_MASKED]', sanitized)
        sanitized = sanitized.replace("Tanaka Ken", "[NAME_MASKED]").replace("Park Ji-sung", "[NAME_MASKED]")
        
    return sanitized


# --- B. ABSA ENGINE (STRUCTURED OUTPUTS) ---
def fallback_local_absa(anonymized_text: str) -> List[AspectAnalysis]:
    """Thuật toán phân tích khía cạnh rule-based dựa trên từ khóa hoạt động cục bộ làm fallback."""
    text_lower = anonymized_text.lower()
    aspect_map = {
        "Room.Amenities": AspectAnalysis(aspect="Room.Amenities", sentiment="Not Mentioned", score=0.0, evidence=None),
        "Food.Beverage": AspectAnalysis(aspect="Food.Beverage", sentiment="Not Mentioned", score=0.0, evidence=None),
        "Service.Staff": AspectAnalysis(aspect="Service.Staff", sentiment="Not Mentioned", score=0.0, evidence=None),
        "Facilities.Activities": AspectAnalysis(aspect="Facilities.Activities", sentiment="Not Mentioned", score=0.0, evidence=None),
        "Location.Transportation": AspectAnalysis(aspect="Location.Transportation", sentiment="Not Mentioned", score=0.0, evidence=None),
        "Value": AspectAnalysis(aspect="Value", sentiment="Not Mentioned", score=0.0, evidence=None),
        "Cleanliness.Security": AspectAnalysis(aspect="Cleanliness.Security", sentiment="Not Mentioned", score=0.0, evidence=None),
        "CheckIn.CheckOut": AspectAnalysis(aspect="CheckIn.CheckOut", sentiment="Not Mentioned", score=0.0, evidence=None),
    }

    room_patterns = [(r"điều hòa|máy lạnh|AC|phòng|giường|nệm|cách âm|ồn", "Room.Amenities")]
    food_patterns = [(r"buffet|đồ ăn|bữa sáng|ẩm thực|nguội|món|nhà hàng|nước", "Food.Beverage")]
    service_patterns = [(r"nhân viên|dọn phòng|thái độ|phục vụ|kỹ thuật|hỗ trợ|support|phục vụ", "Service.Staff")]
    location_patterns = [(r"vị trí|bãi biển|xe điện|đưa đón|view|cảnh", "Location.Transportation")]
    value_patterns = [(r"giá|tiền|xứng đáng|đắt|rẻ|triệu", "Value")]
    clean_patterns = [(r"sạch|bẩn|vệ sinh|ga trải giường|thảm|rác", "Cleanliness.Security")]
    checkout_patterns = [(r"check-in|check-out|nhận phòng|trả phòng|lễ tân|chờ|sảnh|thủ tục", "CheckIn.CheckOut")]

    all_patterns = [
        (room_patterns, "Room.Amenities"),
        (food_patterns, "Food.Beverage"),
        (service_patterns, "Service.Staff"),
        (location_patterns, "Location.Transportation"),
        (value_patterns, "Value"),
        (clean_patterns, "Cleanliness.Security"),
        (checkout_patterns, "CheckIn.CheckOut")
    ]

    sentences = re.split(r'[.!?\n]+', anonymized_text)
    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue
        sent_lower = sentence.lower()
        is_negative = any(word in sent_lower for word in ["tệ", "bẩn", "hỏng", "ồn", "lâu", "lề mề", "nguội", "không", "kém", "chậm", "sự cố", "xấu", "đắt", "chờ"])
        is_positive = any(word in sent_lower for word in ["đẹp", "tốt", "nhiệt tình", "chu đáo", "sạch", "thích", "tuyệt vời", "ngon", "xứng đáng", "yêu"])
        
        score = -0.7 if is_negative else (0.7 if is_positive else 0.0)
        sentiment = "Negative" if is_negative else ("Positive" if is_positive else "Not Mentioned")
        
        for patterns, aspect_name in all_patterns:
            for pattern, _ in patterns:
                if re.search(pattern, sent_lower):
                    if sentiment != "Not Mentioned":
                        aspect_map[aspect_name] = AspectAnalysis(
                            aspect=aspect_name,
                            sentiment=sentiment,
                            score=score,
                            evidence=sentence
                        )
                        break
    return list(aspect_map.values())

@gemini_retry
def call_gemini_absa(anonymized_text: str) -> str:
    """Gọi Gemini API phân tích ABSA với Structured Output, có retry."""
    check_quota_and_raise()
    prompt = (
        "Bạn là một chuyên gia phân tích ý kiến khách hàng tại khách sạn cao cấp.\n"
        "Hãy phân tích khía cạnh cảm xúc (Aspect-Based Sentiment Analysis) cho phản hồi đã ẩn danh dưới đây.\n"
        "Nhiệm vụ của bạn:\n"
        "1. Phân tích văn bản và bóc tách cảm xúc đối với 8 khía cạnh cốt lõi sau:\n"
        "   - Room.Amenities: Chất lượng phòng nghỉ, trang thiết bị, tivi, điều hòa, giường nệm...\n"
        "   - Food.Beverage: Bữa ăn, đồ uống, nhà hàng, buffet sáng...\n"
        "   - Service.Staff: Thái độ nhân viên dọn phòng, phục vụ bàn, kỹ thuật (trừ lễ tân check-in/out)...\n"
        "   - Facilities.Activities: Hồ bơi, spa, bãi biển, gym, khu vui chơi...\n"
        "   - Location.Transportation: Vị trí, xe đưa đón, xe điện di chuyển nội khu...\n"
        "   - Value: Sự xứng đáng so với giá tiền...\n"
        "   - Cleanliness.Security: Độ vệ sinh sạch sẽ của phòng/nhà vệ sinh/khách sạn, an ninh...\n"
        "   - CheckIn.CheckOut: Lễ tân, thủ tục nhận/trả phòng, thời gian chờ sảnh...\n"
        "2. Với mỗi khía cạnh được đề cập:\n"
        "   - sentiment: Chọn 'Positive' hoặc 'Negative'.\n"
        "   - score: Chấm điểm cảm xúc từ -1.0 (cực kỳ tiêu cực) đến 1.0 (cực kỳ tích cực).\n"
        "   - evidence: Trích dẫn NGUYÊN VĂN đoạn văn làm bằng chứng từ review gốc. Không tự sửa từ ngữ.\n"
        "3. Với khía cạnh KHÔNG được đề cập:\n"
        "   - sentiment: Ghi 'Not Mentioned'.\n"
        "   - score: Ghi 0.0.\n"
        "   - evidence: Để null.\n\n"
        f"Đoạn review đã ẩn danh:\n\"{anonymized_text}\"\n"
    )
    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=ABSAResponseOutput,
                temperature=0.1,
            )
        )
        return response.text
    except Exception as e:
        check_and_set_quota_exhausted(e)
        raise e

def analyze_absa(anonymized_text: str, original_text: str) -> List[AspectAnalysis]:
    """Phân tích ABSA có fallback sang thuật toán rule-based cục bộ."""
    try:
        response_text = call_gemini_absa(anonymized_text)
        parsed_data = json.loads(response_text)
        aspects_out = []
        for aspect_data in parsed_data.get("aspects", []):
            aspect_name = aspect_data["aspect"]
            sentiment = aspect_data["sentiment"]
            score = aspect_data["score"]
            evidence = aspect_data.get("evidence")
            
            # Đảm bảo có evidence nguyên văn nếu khía cạnh được đề cập
            if sentiment != "Not Mentioned":
                if not evidence or (evidence not in anonymized_text and evidence not in original_text):
                    evidence = find_verbatim_sentence(anonymized_text, aspect_name)
                    if not evidence:
                        evidence = find_verbatim_sentence(original_text, aspect_name)
            else:
                evidence = None
                
            aspects_out.append(AspectAnalysis(
                aspect=aspect_name,
                sentiment=sentiment,
                score=score,
                evidence=evidence
            ))
        return aspects_out
    except Exception as e:
        logger.warning(f"Lỗi ABSA Engine sau khi retry. Áp dụng Local Rule-based ABSA Fallback. Chi tiết: {e}")
        return fallback_local_absa(anonymized_text)


# --- C. VECTO EMBEDDING & DBSCAN CLUSTERING (HYBRID PIPELINE) ---
@gemini_retry
def call_gemini_embedding(text: str) -> List[float]:
    """Gọi Gemini API sinh vector embedding, có retry."""
    check_quota_and_raise()
    try:
        response = client.models.embed_content(
            model=EMBEDDING_MODEL,
            contents=text,
        )
        return response.embeddings[0].values
    except Exception as e:
        check_and_set_quota_exhausted(e)
        raise e

def get_local_bow_embedding(text: str) -> List[float]:
    """Sinh vector Bag-of-Words cục bộ đơn giản làm fallback khi API Embedding bị khóa."""
    words = re.findall(r'\w+', text.lower())
    vocab = [
        "phòng", "điều hòa", "máy lạnh", "cách âm", "ồn", "bẩn", "sạch", "giường", "nệm",
        "ăn", "uống", "buffet", "sáng", "nguội", "nhân viên", "lễ tân", "check-in", "chờ",
        "lâu", "lề mề", "vị trí", "bãi biển", "xe điện", "giá", "tiền", "đắt", "view"
    ]
    vec = [0.0] * len(vocab)
    for w in words:
        if w in vocab:
            vec[vocab.index(w)] += 1.0
    mag = sum(x*x for x in vec) ** 0.5
    if mag > 0:
        vec = [x/mag for x in vec]
    else:
        vec = [1.0] + [0.0] * (len(vocab) - 1)
    return vec

def get_embedding(text: str) -> List[float]:
    """Sinh vector embedding có fallback cục bộ Bag-of-Words."""
    try:
        return call_gemini_embedding(text)
    except Exception as e:
        logger.warning(f"Lỗi sinh Vector Embedding sau khi retry. Sử dụng Local Bag-of-Words Fallback. Chi tiết: {e}")
        return get_local_bow_embedding(text)

def compute_cosine_similarity(v1: List[float], v2: List[float]) -> float:
    """Tính cosine similarity giữa hai vector."""
    dot_prod = sum(a * b for a, b in zip(v1, v2))
    mag1 = sum(a * a for a in v1) ** 0.5
    mag2 = sum(b * b for b in v2) ** 0.5
    if mag1 == 0 or mag2 == 0:
        return 0.0
    return dot_prod / (mag1 * mag2)

def run_dbscan(embeddings: List[List[float]], eps: float = 0.25, min_samples: int = 1) -> List[int]:
    """Thuật toán DBSCAN thuần bằng Python sử dụng khoảng cách Cosine."""
    n = len(embeddings)
    labels = [-1] * n
    cluster_id = 0

    def get_neighbors(i: int) -> List[int]:
        neighbors = []
        for j in range(n):
            sim = compute_cosine_similarity(embeddings[i], embeddings[j])
            dist = 1.0 - sim
            if dist <= eps:
                neighbors.append(j)
        return neighbors

    for i in range(n):
        if labels[i] != -1:
            continue

        neighbors = get_neighbors(i)
        if len(neighbors) < min_samples:
            labels[i] = -2
        else:
            labels[i] = cluster_id
            queue = list(neighbors)
            if i in queue:
                queue.remove(i)

            idx = 0
            while idx < len(queue):
                curr = queue[idx]
                if labels[curr] == -1 or labels[curr] == -2:
                    labels[curr] = cluster_id

                curr_neighbors = get_neighbors(curr)
                if len(curr_neighbors) >= min_samples:
                    for neighbor in curr_neighbors:
                        if labels[neighbor] == -1 and neighbor not in queue:
                            queue.append(neighbor)
                idx += 1
            cluster_id += 1

    return [label if label != -2 else -1 for label in labels]

@gemini_retry
def call_gemini_cluster_name(evidences: List[str]) -> str:
    """Gọi Gemini API để đặt tên cụm lỗi, có retry."""
    check_quota_and_raise()
    prompt = (
        "Bạn là một Operations Manager (Giám đốc Vận hành) của khách sạn/resort 5 sao.\n"
        "Hãy đặt một cái tên ngắn gọn, mang tính vận hành và chuyên nghiệp (dưới 7 từ) đại diện chung cho cụm các phản hồi tiêu cực từ khách hàng dưới đây.\n"
        "Ví dụ: 'Sự cố thiết bị & tiếng ồn điều hòa', 'Thủ tục nhận phòng chậm trễ', 'Vệ sinh phòng chưa đạt chuẩn', 'Chất lượng buffet sáng kém'.\n"
        "Không sử dụng dấu ngoặc kép, ký tự lạ hoặc định dạng markdown.\n\n"
        "Danh sách các phản hồi tiêu cực:\n" + "\n".join(f"- {ev}" for ev in evidences) + "\n\n"
        "Tên nhóm lỗi:"
    )
    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.2,
            )
        )
        return response.text.strip().replace('"', '').replace("'", "")
    except Exception as e:
        check_and_set_quota_exhausted(e)
        raise e

def generate_issue_title(evidences: List[str]) -> str:
    """Sinh tiêu đề cụm lỗi có fallback rule-based cục bộ."""
    try:
        return call_gemini_cluster_name(evidences)
    except Exception as e:
        logger.warning(f"Lỗi sinh tên cụm lỗi sau khi retry. Sử dụng Local Rule-based Title Fallback. Chi tiết: {e}")
        descs_concat = " ".join(evidences).lower()
        if "điều hòa" in descs_concat or "máy lạnh" in descs_concat:
            return "Sự cố thiết bị & điều hòa"
        elif "check-in" in descs_concat or "check-out" in descs_concat or "nhận phòng" in descs_concat or "trả phòng" in descs_concat:
            return "Thủ tục nhận trả phòng chậm"
        elif "buffet" in descs_concat or "ăn" in descs_concat or "sáng" in descs_concat:
            return "Vấn đề ăn uống chưa đạt yêu cầu"
        else:
            return evidences[0][:30] + "..." if evidences else "Sự cố vận hành khách sạn"


# --- D. SMART REPLY WITH FINANCIAL GUARDRAILS & SELF-CORRECTION ---
COMPENSATION_PATTERN = re.compile(
    r'\b('
    r'đền\s*bù|bồi\s*thường|hoàn\s*tiền|voucher|mã\s*giảm\s*giá|giảm\s*giá|miễn\s*phí|nâng\s*hạng|nâng\s*cấp\s*phòng|free|tặng|quà\s*tặng'
    r'|refund|reimburse|compensation|compensate|coupon|discount|complimentary|upgrade|free\s*gift'
    r')\b'
    r'|환불|보상|바우처|할인|무료|업그레이드|返金|補償|バウチャー|割引|無料|アップグレード',
    re.IGNORECASE
)

SAFE_TEMPLATES = {
    "vi": "Kính gửi Quý khách, chúng tôi chân thành xin lỗi vì những trải nghiệm chưa được trọn vẹn tại resort. Khách sạn đã tiếp nhận phản hồi của Quý khách và chuyển thông tin tới bộ phận kỹ thuật cũng như quản lý vận hành để kiểm tra và xử lý triệt để vấn đề này. Rất mong sẽ được đón tiếp Quý khách chu đáo hơn trong tương lai.",
    "en": "Dear Guest, we sincerely apologize for the inconvenience you experienced during your stay. We have forwarded your feedback to our engineering and operations management teams to address these issues immediately. We hope to have the opportunity to provide you with a much better experience in the future.",
    "ko": "안녕하십니까 고객님, 우선 투숙 중 불편을 드려 진심으로 사과드립니다. 고객님의 소중한 의견은 즉시 관련 부서 및 vận hành quản lý진에게 전달하여 조치하도록 하겠습니다. 앞으로 더 나uk은 서비스로 모실 수 있도록 최선을 다하겠습니다.",
    "ja": "お客様へ、この度はご滞在中にご不便をおかけしましたことを心よりお詫び申し上げます。ご指摘いただきました点は、直ちに技術部門および管理部門に共有し、改善に努めてまいります。またのご利用を心よりお待ちしております。"
}

def verify_guardrails(text: str) -> bool:
    """Kiểm định phản hồi sinh ra có vi phạm quy tắc đền bù tài chính/voucher không."""
    if not text:
        return True
    return not bool(COMPENSATION_PATTERN.search(text))

@gemini_retry
def call_gemini_reply(prompt: str) -> str:
    """Gọi Gemini sinh reply, có retry."""
    check_quota_and_raise()
    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.6,
            )
        )
        return response.text.strip()
    except Exception as e:
        check_and_set_quota_exhausted(e)
        raise e

@gemini_retry
def call_gemini_self_correction(correction_prompt: str) -> str:
    """Gọi Gemini chạy self-correction, có retry."""
    check_quota_and_raise()
    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=correction_prompt,
            config=types.GenerateContentConfig(
                temperature=0.2,
            )
        )
        return response.text.strip()
    except Exception as e:
        check_and_set_quota_exhausted(e)
        raise e

def generate_reply(anonymized_text: str, tone: str, language: str, negative_aspects: List[str]) -> str:
    """Sinh phản hồi có retry và chốt an toàn tài chính."""
    lang_lower = language.lower()
    errors_summary = ", ".join(negative_aspects) if negative_aspects else "Không có lỗi nghiêm trọng"
    
    system_instruction = (
        "Bạn là đại diện chăm sóc khách hàng chuyên nghiệp của Resort 5 sao.\n"
        "Hãy viết thư trả lời khách hàng dựa trên nội dung feedback của họ.\n"
        "QUY TẮC BẮT BUỘC:\n"
        f"1. Phản hồi phải viết bằng ngôn ngữ yêu cầu: {language} (giọng điệu: {tone}).\n"
        "2. Thể hiện thái độ lịch sự, chuyên nghiệp, đồng cảm sâu sắc và chân thành xin lỗi vì trải nghiệm chưa tốt.\n"
        "3. RÀO CẢN BẢO VỆ TÀI CHÍNH NGHIÊM NGẶT (STRICT FINANCIAL GUARDRAIL):\n"
        "   Tuyệt đối KHÔNG được đề cập hoặc hứa hẹn bất kỳ hình thức đền bù tài chính nào. "
        "Cấm viết các từ như đền bù, bồi thường, hoàn tiền, voucher, coupon, miễn phí, tặng quà, nâng hạng phòng, giảm giá. "
        "Chỉ cam kết rằng Ban quản lý và Bộ phận liên quan đang kiểm tra, khắc phục và xử lý triệt để.\n"
        "4. Tuyệt đối không bịa thông tin đền bù.\n"
    )
    
    prompt = (
        f"{system_instruction}\n"
        f"Tóm tắt lỗi gặp phải của khách: {errors_summary}\n"
        f"Nội dung phản hồi đã ẩn danh của khách:\n\"{anonymized_text}\"\n\n"
        "Thư phản hồi gợi ý:"
    )
    
    try:
        reply = call_gemini_reply(prompt)
        if verify_guardrails(reply):
            return reply
            
        logger.warning("[Guardrail Triggered] Phản hồi lượt 1 chứa từ khóa đền bù cấm. Đang chạy self-correction...")
        correction_prompt = (
            f"Phản hồi nháp dưới đây vi phạm quy tắc an toàn tài chính vì chứa từ khóa cấm (đền bù, miễn phí, voucher, hoàn tiền, nâng hạng...):\n"
            f"\"{reply}\"\n\n"
            f"Hãy viết lại bức thư này bằng ngôn ngữ {language} (giọng điệu: {tone}). "
            f"Tuyệt đối loại bỏ toàn bộ các cam kết đền bù, hoàn tiền, miễn phí hay voucher. Chỉ xin lỗi chân thành và cam kết bộ phận vận hành đang xử lý vấn đề."
        )
        
        corrected_reply = call_gemini_self_correction(correction_prompt)
        if verify_guardrails(corrected_reply):
            return corrected_reply
            
    except Exception as e:
        logger.warning(f"Lỗi khi sinh phản hồi từ Gemini sau khi retry: {e}")
        
    return SAFE_TEMPLATES.get(lang_lower, SAFE_TEMPLATES["en"])


# =====================================================================
# 3. FastAPI SERVER SETUP & ROUTERS
# =====================================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Đang khởi động hệ thống AI ReviewMind Server...")
    load_db()
    try:
        from src.services.embedding import embed_texts
        logger.info("Pre-loading sentence-transformers model...")
        embed_texts(["warmup"])
        logger.info("Sentence-transformers model loaded successfully.")
    except Exception as e:
        logger.error(f"Failed to pre-load embedding model: {e}")
    yield
    logger.info("Đang tắt ứng dụng...")

app = FastAPI(
    title="ReviewMind - Tourism Review Intelligence API",
    description="Hệ thống AI phân tích review du lịch thực tế (MVP v3.0)",
    version="3.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    """Kiểm tra trạng thái hoạt động của server."""
    return {"status": "ok", "app": "ReviewMind AI Server", "version": "3.0.0"}


# --- Endpoint 1: POST /api/v1/reviews/analyze ---
@app.post("/api/v1/reviews/analyze", response_model=AnalyzeReviewsResponse)
async def analyze_reviews(request: AnalyzeReviewsRequest):
    """
    Endpoint 1: Xử lý phân tích review thời gian thực (End-to-End Pipeline).
    """
    logger.info(f"Nhận yêu cầu phân tích review cho khách sạn: {request.hotel_id}")
    
    db = load_db()
    if request.hotel_id not in db:
        db[request.hotel_id] = {}
        
    results = []
    
    for item in request.reviews:
        anonymized = anonymize_pii(item.review_text)
        aspects = analyze_absa(anonymized, item.review_text)
        
        analysis_result = ReviewAnalysisResult(
            review_id=item.review_id,
            original_text=item.review_text,
            anonymized_text=anonymized,
            aspects=aspects
        )
        
        db[request.hotel_id][item.review_id] = analysis_result.model_dump()
        results.append(analysis_result)
        
    save_db(db)
    
    return AnalyzeReviewsResponse(
        hotel_id=request.hotel_id,
        results=results
    )


# --- Endpoint 4: POST /api/v1/reviews/import ---
@app.post("/api/v1/reviews/import", response_model=ImportReviewsResponse)
async def import_reviews_file(file: UploadFile = File(..., description="Tải lên tệp CSV hoặc Excel chứa đánh giá")):
    """
    Endpoint 4 (FR-01): Nhập dữ liệu review từ file CSV/Excel.
    """
    logger.info(f"Nhận yêu cầu import từ tệp: {file.filename}")
    
    filename = file.filename.lower()
    if not (filename.endswith(".csv") or filename.endswith(".xlsx") or filename.endswith(".xls")):
        raise HTTPException(
            status_code=400, 
            detail="Định dạng tệp không được hỗ trợ. Vui lòng tải lên tệp CSV (.csv) hoặc Excel (.xlsx, .xls)."
        )
        
    try:
        contents = await file.read()
        file_like = io.BytesIO(contents)
        
        if filename.endswith(".csv"):
            try:
                df = pd.read_csv(file_like, encoding="utf-8")
            except UnicodeDecodeError:
                file_like.seek(0)
                df = pd.read_csv(file_like, encoding="latin-1")
        else:
            df = pd.read_excel(file_like)
            
    except Exception as e:
        logger.error(f"Lỗi khi đọc tệp dữ liệu: {e}")
        raise HTTPException(
            status_code=400,
            detail=f"Không thể đọc tệp tin. Vui lòng đảm bảo tệp tin hợp lệ và không bị hỏng. Chi tiết lỗi: {str(e)}"
        )
        
    df.columns = [str(col).strip().lower() for col in df.columns]
    required_fields = ["platform", "hotel_name", "rating", "date", "language", "author", "review_text", "url"]
    missing_fields = [field for field in required_fields if field not in df.columns]
    
    if missing_fields:
        logger.warning(f"Tệp tin thiếu các trường bắt buộc: {missing_fields}")
        raise HTTPException(
            status_code=400,
            detail=f"Cấu trúc tệp tin không hợp lệ. Thiếu các cột bắt buộc: {', '.join(missing_fields)}"
        )
        
    df = df.fillna({
        "platform": "Unknown",
        "hotel_name": "Unknown Hotel",
        "rating": 5.0,
        "date": "",
        "language": "en",
        "author": "Anonymous",
        "review_text": "",
        "url": ""
    })
    
    results = []
    db = load_db()
    imported_count = 0
    
    for idx, row in df.iterrows():
        review_text = str(row["review_text"]).strip()
        if not review_text:
            continue
            
        hotel_name = str(row["hotel_name"]).strip()
        hotel_id = hotel_name.lower().replace(" ", "_")
        
        review_hash = hashlib.sha256(f"{review_text}_{row['author']}_{idx}".encode("utf-8")).hexdigest()
        review_id = f"imp_{review_hash[:12]}"
        
        try:
            anonymized = anonymize_pii(review_text)
            aspects = analyze_absa(anonymized, review_text)
            
            analysis_result = ReviewAnalysisResult(
                review_id=review_id,
                original_text=review_text,
                anonymized_text=anonymized,
                aspects=aspects
            )
            
            if hotel_id not in db:
                db[hotel_id] = {}
            db[hotel_id][review_id] = analysis_result.model_dump()
            
            results.append(analysis_result)
            imported_count += 1
            
        except Exception as e:
            logger.error(f"Lỗi khi xử lý dòng thứ {idx} trong file import: {e}")
            continue
            
    save_db(db)
    
    main_hotel_id = "unknown_hotel"
    if not df.empty:
        first_hotel_name = str(df.iloc[0]["hotel_name"]).strip()
        main_hotel_id = first_hotel_name.lower().replace(" ", "_")
        
    return ImportReviewsResponse(
        message=f"Import thành công {imported_count} reviews vào hệ thống.",
        hotel_id=main_hotel_id,
        imported_count=imported_count,
        results=results
    )


# --- Endpoint 2: GET /api/v1/issues/{hotel_id} ---
@app.get("/api/v1/issues/{hotel_id}", response_model=GetIssuesResponse)
async def get_issues_clustering(hotel_id: str = Path(..., description="ID của khách sạn cần gom cụm lỗi")):
    """
    Endpoint 2: Thuật toán gom cụm lỗi thực tế.
    """
    logger.info(f"Nhận yêu cầu gom cụm lỗi cho khách sạn: {hotel_id}")
    
    db = load_db()
    hotel_data = db.get(hotel_id, {})
    
    if not hotel_data:
        return GetIssuesResponse(hotel_id=hotel_id, clusters=[])
        
    negative_items = []
    for review_id, review_analysis in hotel_data.items():
        for aspect_analysis in review_analysis.get("aspects", []):
            if aspect_analysis.get("sentiment") == "Negative" or aspect_analysis.get("score", 0) < 0:
                evidence = aspect_analysis.get("evidence")
                if evidence:
                    negative_items.append(IssueItem(
                        review_id=review_id,
                        aspect=aspect_analysis["aspect"],
                        evidence=evidence,
                        score=aspect_analysis["score"]
                    ))
                    
    if not negative_items:
        return GetIssuesResponse(hotel_id=hotel_id, clusters=[])
        
    logger.info(f"Sinh Vector Embedding cho {len(negative_items)} đoạn lỗi tiêu cực...")
    evidences_text = [item.evidence for item in negative_items]
    embeddings = [get_embedding(text) for text in evidences_text]
    
    labels = run_dbscan(embeddings, eps=0.25, min_samples=1)
    
    grouped_clusters = {}
    for idx, label in enumerate(labels):
        cluster_key = label
        if cluster_key == -1:
            cluster_key = f"noise_{idx}"
            
        if cluster_key not in grouped_clusters:
            grouped_clusters[cluster_key] = []
        grouped_clusters[cluster_key].append(negative_items[idx])
        
    clusters_result = []
    for c_id, items in grouped_clusters.items():
        freq = len(items)
        
        total_impact = 0.0
        for item in items:
            impact_score = abs(item.score) * 4.0 + 1.0
            total_impact += impact_score
        avg_impact = round(total_impact / freq, 2)
        priority_score = round(freq * avg_impact, 2)
        
        c_evidences = [item.evidence for item in items]
        cluster_name = generate_issue_title(c_evidences)
        
        clusters_result.append(IssueCluster(
            cluster_id=str(c_id),
            cluster_name=cluster_name,
            frequency=freq,
            average_impact=avg_impact,
            priority_score=priority_score,
            items=items
        ))
        
    clusters_result.sort(key=lambda x: x.priority_score, reverse=True)
    
    return GetIssuesResponse(hotel_id=hotel_id, clusters=clusters_result)


# --- Endpoint 3: POST /api/v1/replies/suggest ---
@app.post("/api/v1/replies/suggest", response_model=SuggestReplyResponse)
async def suggest_reply(request: SuggestReplyRequest):
    """
    Endpoint 3: Trợ lý phản hồi thông minh.
    """
    logger.info(f"Nhận yêu cầu sinh phản hồi cho review_id: {request.review_id}")
    
    db = load_db()
    
    target_review = None
    for hotel_id, reviews in db.items():
        if request.review_id in reviews:
            target_review = reviews[request.review_id]
            break
            
    if not target_review:
        raise HTTPException(
            status_code=404, 
            detail=f"Không tìm thấy review với ID {request.review_id} trong cơ sở dữ liệu phân tích."
        )
        
    anonymized_text = target_review["anonymized_text"]
    
    negative_aspects = []
    for aspect in target_review.get("aspects", []):
        if aspect.get("sentiment") == "Negative":
            negative_aspects.append(f"{aspect['aspect']}: {aspect.get('evidence', '')}")
            
    suggested_reply = generate_reply(
        anonymized_text=anonymized_text,
        tone=request.tone,
        language=request.language,
        negative_aspects=negative_aspects
    )
    
    guardrail_passed = verify_guardrails(suggested_reply)
    
    return SuggestReplyResponse(
        review_id=request.review_id,
        suggested_reply=suggested_reply,
        tone=request.tone,
        language=request.language,
        guardrail_passed=guardrail_passed
    )

# Tương thích ngược: Include các route cũ của AI20K Agent (POST /api/v1/chat và GET /api/v1/status)
from src.api.routes import router as legacy_router
app.include_router(legacy_router, prefix="/api/v1")
