import asyncio
import sys
import os

# Add root directory to path to import src
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))

from src.services.db_service import DBService

print("=== Running POSITIVE_ASPECTS query via DBService.query_data ===")
data = DBService.query_data(
    hotel_id="1",
    intent="POSITIVE_ASPECTS",
    filters={}
)
positives = data.get("positive_aspects", [])
print(f"Postgres query returned {len(positives)} positive aspects.")
if positives:
    print("Sample positive aspect:")
    print(positives[0])

print("\n=== Running ASPECT_ANALYSIS query for Food.Beverage via DBService.query_data ===")
data_aspect = DBService.query_data(
    hotel_id="1",
    intent="ASPECT_ANALYSIS",
    filters={"aspect": "Food.Beverage"}
)
aspects = data_aspect.get("aspect_analysis", [])
print(f"Postgres query returned {len(aspects)} Food.Beverage aspects.")
if aspects:
    print("Sample food aspect:")
    print(aspects[0])
