"""End-to-end chatbot timing test for Multi-Agent."""
import asyncio, time
import sys
import httpx

# Reconfigure stdout to print utf-8 characters properly on Windows
sys.stdout.reconfigure(encoding='utf-8')

QUERIES = [
    "Xin chào",
    "Tóm tắt nhanh hôm nay",
    "Có bao nhiêu review?",
    "Khách chê gì nhiều nhất?",
    "Cho tôi 5 review tiêu cực",
]

async def main():
    async with httpx.AsyncClient(timeout=120) as client:
        for q in QUERIES:
            t0 = time.perf_counter()
            r = await client.post(
                "http://127.0.0.1:5000/api/v1/chat/multi-agent",
                json={
                    "message": q, 
                    "hotel_id": "9086", 
                    "session_id": "perf-test-multi-2",
                    "options": {"returnAgentTrace": True}
                }
            )
            elapsed = time.perf_counter() - t0
            data = r.json()
            answer = str(data.get("answer", ""))[:120].replace('\n', ' ')
            intent = data.get("intent", "UNKNOWN")
            agent_path = data.get("agent_path", [])
            latency_ms = data.get("latency_ms", 0)
            metadata = data.get("metadata", {})
            agent_latency = metadata.get("latency", {})
            
            print(f"Q: {q}")
            print(f"  Total: {elapsed:.2f}s (FastAPI reported: {latency_ms}ms)")
            print(f"  Intent: {intent}")
            print(f"  Path: {' -> '.join(agent_path)}")
            print(f"  Agent Latency detail:")
            for node, ms in agent_latency.items():
                print(f"    - {node}: {ms:.1f}ms")
            print(f"  A: {answer}...")
            print("-" * 60)

asyncio.run(main())
