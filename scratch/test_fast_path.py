"""Test fast-path rule-based detection timing vs LLM path."""
import sys, time
sys.path.insert(0, '.')

from src.agents.nodes.example_node import _rule_based_analyze

tests = [
    ("tóm tắt hôm nay", False),
    ("lấy cho tôi 20 đánh giá tiêu cực phàn nàn về nhân viên", False),
    ("hiện tại khách sạn có bao nhiêu đánh giá tiêu cực", False),
    ("các đánh giá phàn nàn về nhân viên thời gian mới nhất", False),
    ("đánh giá về phòng ngủ trên TripAdvisor", False),
    ("điểm mạnh của khách sạn là gì", False),
    ("soạn mẫu phản hồi cho review tiêu cực", False),
    ("khách sạn có bao nhiêu review từ Booking tháng này", False),
    # Short with history → should fall to LLM
    ("cái đó", True),
    ("tiếp theo", True),
]

print("Fast-path Rule-based Detector:")
print("=" * 60)
for q, has_hist in tests:
    t0 = time.perf_counter()
    result = _rule_based_analyze(q, has_hist)
    elapsed_ms = (time.perf_counter() - t0) * 1000
    if result:
        print(f"✅ FAST [{elapsed_ms:.2f}ms] {q!r}")
        print(f"   → intent={result['intent']} aspect={result['filters'].get('aspect')} time={result['filters'].get('time_filter')} platform={result['filters'].get('platform')}")
    else:
        print(f"🔄 LLM  [{elapsed_ms:.2f}ms] {q!r} (needs LLM)")
    print()
