import asyncio
from dotenv import load_dotenv
load_dotenv()

from src.agents.graph import agent

async def main():
    print("Running agent...")
    result = await agent.ainvoke({
        "query": "Tổng quan khách sạn",
        "context": "Hotel Name: AI20K Seaside Demo Hotel\nDescription: A luxury beachfront hotel in Da Nang.\nStar Rating: 5 stars\nAddress: 123 Vo Nguyen Giap, Da Nang, Vietnam\nTop Issues:\n- Check-in chậm (severity: high, count: 38)\nRecommendations:\n- Tối ưu quy trình check-in giờ cao điểm"
    })
    print("Result state:")
    print(result)

if __name__ == "__main__":
    asyncio.run(main())
