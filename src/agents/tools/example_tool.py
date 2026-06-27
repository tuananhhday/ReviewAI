import ast
import operator
import re
from typing import Optional
from langchain_core.tools import tool

from src.services.db_service import DBService
from src.services.responder import SmartResponder

# Safe operator mapping for calculator
_SAFE_OPERATORS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.FloorDiv: operator.floordiv,
    ast.Mod: operator.mod,
    ast.Pow: operator.pow,
    ast.USub: operator.neg,
    ast.UAdd: operator.pos,
}

def _eval_node(node: ast.AST) -> float:
    """Recursively evaluate AST node using safe operators only."""
    if isinstance(node, ast.Constant):
        if isinstance(node.value, (int, float)):
            return node.value
        raise ValueError(f"Unsupported constant type: {type(node.value)}")
    elif isinstance(node, ast.UnaryOp):
        op_func = _SAFE_OPERATORS.get(type(node.op))
        if op_func is None:
            raise ValueError(f"Unsupported operator: {type(node.op).__name__}")
        return op_func(_eval_node(node.operand))
    elif isinstance(node, ast.BinOp):
        op_func = _SAFE_OPERATORS.get(type(node.op))
        if op_func is None:
            raise ValueError(f"Unsupported operator: {type(node.op).__name__}")
        return op_func(_eval_node(node.left), _eval_node(node.right))
    else:
        raise ValueError(f"Unsupported expression: {type(node).__name__}")


@tool
def calculate(expression: str) -> str:
    """Tính toán biểu thức toán học an toàn (không dùng eval).

    Hỗ trợ: +, -, *, /, //, %, ** và dấu ngoặc.

    Args:
        expression: Biểu thức cần tính (ví dụ: "2 + 3 * 4")

    Returns:
        Kết quả tính toán
    """
    try:
        tree = ast.parse(expression, mode="eval")
        result = _eval_node(tree.body)
        return str(result)
    except (SyntaxError, ValueError, TypeError, ZeroDivisionError) as e:
        return f"Lỗi tính toán: {e}"


@tool
def search_knowledge(hotel_id: str, query: str, aspect: Optional[str] = None, platform: Optional[str] = None, rating_threshold: Optional[float] = None) -> str:
    """Tìm kiếm thông tin các reviews trong database sử dụng Hybrid RAG (kết hợp vector search và các bộ lọc SQL).

    Args:
        hotel_id: ID của khách sạn cần tìm kiếm (bắt buộc).
        query: Câu truy vấn để tìm kiếm tương đồng vector (bắt buộc).
        aspect: Khía cạnh dịch vụ cần lọc (Room.Amenities, Food.Beverage, Service.Staff, etc.).
        platform: Nền tảng đánh giá cần lọc (Booking, TripAdvisor, Agoda, etc.).
        rating_threshold: Ngưỡng rating tối đa (ví dụ: 6.5 để lọc reviews tiêu cực).

    Returns:
        Dữ liệu thô kết quả tìm kiếm các đánh giá (định dạng text có cấu trúc).
    """
    if not hotel_id:
        return "Lỗi: Thiếu hotel_id để thực hiện tìm kiếm."
    
    results = DBService.hybrid_retrieval(
        hotel_id=hotel_id,
        query_text=query,
        aspect=aspect,
        platform=platform,
        rating_threshold=rating_threshold,
        limit=5
    )
    
    if not results:
        return f"Không tìm thấy reviews nào phù hợp với các tiêu chí tìm kiếm."
        
    formatted = []
    for idx, r in enumerate(results):
        formatted.append(
            f"Review {idx + 1}:\n"
            f"- ID: {r.get('review_id')}\n"
            f"- Rating: {r.get('rating')}/10\n"
            f"- Platform: {r.get('platform')}\n"
            f"- Date: {r.get('review_date')}\n"
            f"- Content: \"{r.get('review_text')}\"\n"
        )
    return "\n".join(formatted)


@tool
def get_hotel_stats(hotel_id: str, time_filter: Optional[str] = None) -> str:
    """Lấy thông tin thống kê của khách sạn (tổng số review, số review đã phân tích, rating trung bình), hỗ trợ lọc theo thời gian.

    Args:
        hotel_id: ID của khách sạn cần lấy thống kê.
        time_filter: Bộ lọc thời gian (ví dụ: 'tháng này', 'tháng trước', '2026-06').

    Returns:
        Thông tin thống kê của khách sạn theo thời gian.
    """
    if not hotel_id:
        return "Lỗi: Thiếu hotel_id để lấy thống kê."
        
    filters = {}
    if time_filter:
        filters["time_filter"] = time_filter
        
    stats = DBService.query_data(hotel_id, "REVIEW_COUNT", filters)
    if not stats:
        return "Không có dữ liệu thống kê cho khách sạn này."
        
    period_str = f" trong khoảng thời gian '{time_filter}'" if time_filter else " tổng quan"
    return (
        f"Thống kê khách sạn (ID: {hotel_id}){period_str}:\n"
        f"- Tổng số review: {stats.get('totalReviews', 0)}\n"
        f"- Số review đã phân tích: {stats.get('analyzedReviews', 0)}\n"
        f"- Điểm rating trung bình: {stats.get('averageRating', 0.0)}/10"
    )


@tool
def generate_smart_reply(review_id: str, tone: str = "empathetic", language: str = "vi") -> str:
    """Sinh mẫu phản hồi thông minh, đồng cảm cho một đánh giá cụ thể của khách hàng, đảm bảo tuân thủ nghiêm ngặt rào cản tài chính (Financial Guardrails).

    Args:
        review_id: ID của review cần phản hồi.
        tone: Giọng điệu của thư phản hồi (empathetic, professional, polite).
        language: Ngôn ngữ viết thư (vi, en, ko, ja).

    Returns:
        Mẫu phản hồi gợi ý đã qua kiểm định an toàn tài chính.
    """
    review = DBService.get_review_by_id(review_id)
    if not review:
        return f"Lỗi: Không tìm thấy review với ID {review_id} trong database."
        
    anonymized_text = review.get("review_text", "")
    negative_aspects = []
    for aspect in review.get("aspects", []):
        if aspect.get("sentiment_label") == "Negative":
            negative_aspects.append(f"{aspect['aspect_name']}: {aspect.get('reason', '')}")
            
    # Use SmartResponder to generate response
    reply = SmartResponder.generate_response(
        sanitized_text=anonymized_text,
        detected_lang=language,
        errors_summary=", ".join(negative_aspects) if negative_aspects else ""
    )
    return reply


@tool
def calculate_priority(frequency: int, impact: float) -> str:
    """Tính toán mức độ ưu tiên khắc phục sự cố (Priority Math) dựa trên tần suất lặp lại và điểm tác động tiêu cực của cụm lỗi.

    Sử dụng công thức: Priority = Frequency * Impact

    Args:
        frequency: Số lần sự cố lặp lại.
        impact: Điểm tác động trung bình của cụm lỗi (từ 1.0 đến 5.0).

    Returns:
        Kết quả tính toán độ ưu tiên và mô tả chi tiết.
    """
    priority = frequency * impact
    return (
        f"Kết quả phân tích độ ưu tiên khắc phục sự cố:\n"
        f"- Tần suất xuất hiện: {frequency} lần\n"
        f"- Điểm tác động tiêu cực trung bình: {impact}/5.0\n"
        f"- Điểm số ưu tiên khắc phục (Priority Score): {priority:.2f}"
    )


@tool
def get_competitor_comparisons(hotel_id: str, competitor_hotel_id: Optional[str] = None) -> str:
    """Lấy dữ liệu so sánh hiệu suất giữa khách sạn và các đối thủ cạnh tranh.

    Dùng tool này khi người dùng hỏi về đối thủ, so sánh rating, bảng xếp hạng,
    hoặc bất kỳ câu hỏi nào liên quan đến khách sạn khác.

    Args:
        hotel_id: ID của khách sạn cần so sánh (bắt buộc).
        competitor_hotel_id: ID cụ thể của khách sạn đối thủ muốn so sánh (tùy chọn).
                             Nếu không cung cấp, trả về tất cả đối thủ đã đăng ký.

    Returns:
        Dữ liệu so sánh rating và chênh lệch điểm số với các đối thủ.
    """
    if not hotel_id:
        return "Lỗi: Thiếu hotel_id để lấy dữ liệu so sánh đối thủ."

    filters: dict = {}
    if competitor_hotel_id:
        filters["competitor_hotel_id"] = competitor_hotel_id

    data = DBService.query_data(hotel_id, "COMPETITOR_COMPARISON", filters)
    comparisons = data.get("competitor_comparisons", []) if data else []

    if not comparisons:
        return (
            "Hiện chưa có dữ liệu so sánh đối thủ được tính toán sẵn. "
            "Hãy kích hoạt pipeline phân tích để tự động đồng bộ và tính điểm so sánh."
        )

    valid = [c for c in comparisons if c.get("competitor_score") is not None]
    lines = [
        f"So sánh đối thủ cạnh tranh của khách sạn (ID: {hotel_id}):",
        f"Tổng số đối thủ đã đăng ký: {len(comparisons)} | Có điểm so sánh: {len(valid)}",
        "",
    ]

    for idx, comp in enumerate(comparisons[:20]):
        score_str = (
            f"{float(comp.get('competitor_score')):.2f}"
            if comp.get("competitor_score") is not None
            else "Chưa có dữ liệu"
        )
        hotel_score = comp.get("hotel_score")
        gap = comp.get("score_gap")
        gap_str = f"{float(gap):+.2f}" if gap is not None else "N/A"
        advantage = "✅ Chúng ta tốt hơn" if gap is not None and float(gap) > 0 else ("⚠️ Đối thủ tốt hơn" if gap is not None and float(gap) < 0 else "")

        lines.append(
            f"{idx + 1}. {comp.get('competitor_name')}\n"
            f"   Điểm ta: {hotel_score} | Điểm họ: {score_str} | Chênh lệch: {gap_str} {advantage}\n"
            f"   Số mẫu ta: {comp.get('sample_size_hotel', '?')} | Số mẫu họ: {comp.get('sample_size_competitor', '?')}\n"
            f"   Cập nhật: {comp.get('comparison_date')}"
        )

    return "\n".join(lines)
