import asyncio
import logging
from src.agents.graph import agent
from src.services.db_service import DBService

logging.basicConfig(level=logging.INFO)

async def test():
    # Use hotel_id 51 (which is TripAdvisor seeded hotel ID in the DB)
    hotel_id = "51"
    question = "Tổng quan tình hình khách sạn này thế nào?"
    
    # We retrieve the actual hotel stats to ensure database connection works
    try:
        hotel = DBService.query_data(hotel_id, "REVIEW_COUNT", {})
        print(f"Database Hotel Stats for ID {hotel_id}: {hotel}")
    except Exception as e:
        print(f"Error fetching hotel stats: {e}")
        return

    print(f"\n--- Invoking agent for hotel {hotel_id} ---")
    result = await agent.ainvoke({
        "query": question,
        "context": f"Hotel ID: {hotel_id}\nHotel Name: test",
        "hotel_id": hotel_id,
        "session_id": "test-session",
        "messages": [],
        "summary": ""
    })
    
    print("\n--- Agent Execution Result ---")
    print(f"Response: {result.get('response')}")
    print(f"Analysis:\n{result.get('analysis')}")

if __name__ == "__main__":
    asyncio.run(test())
