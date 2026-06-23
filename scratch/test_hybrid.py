import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))

from src.services.db_service import DBService

res_q2 = DBService.hybrid_retrieval("test_resort_danang_999", "lấy cho tôi các đnáh giá xấu gần đây", rating_threshold=6.5)
print("q2 results:", res_q2)

res_q3 = DBService.hybrid_retrieval("test_resort_danang_999", "Khách hàng khen ngợi những điểm mạnh nào của chúng ta?")
print("q3 results:", res_q3)

res_q5 = DBService.hybrid_retrieval("test_resort_danang_999", "Cho tôi xem review gốc nói về phòng ồn ào cách âm kém")
print("q5 results:", res_q5)
