"""End-to-end chatbot timing test."""
import asyncio, time
import httpx

QUERIES = [
    "tóm tắt hôm nay",
    "lấy cho tôi 20 đánh giá tiêu cực về nhân viên",
    "bao nhiêu đánh giá tiêu cực",
    "khách hài lòng về điều gì nhất",
]

async def main():
    async with httpx.AsyncClient(timeout=120) as client:
        for q in QUERIES:
            t0 = time.perf_counter()
            r = await client.post(
                "http://127.0.0.1:5000/api/v1/chat",
                json={"message": q, "hotel_id": "9086", "session_id": "perf-test-1"}
            )
            elapsed = time.perf_counter() - t0
            data = r.json()
            response_text = str(data.get("response", ""))[:120]
            analysis = str(data.get("analysis", ""))[:80]
            print(f"[{elapsed:.2f}s] Q: {q}")
            print(f"        A: {response_text}")
            print(f"        Meta: {analysis}")
            print()

asyncio.run(main())
