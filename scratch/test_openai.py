import time
import os
from dotenv import load_dotenv
load_dotenv()

from src.services.llm import get_llm

async def main():
    print("Testing direct OpenAI API invocation...")
    llm = get_llm(model_name="gpt-4o-mini", temperature=0.0)
    
    start = time.perf_counter()
    try:
        res = await llm.ainvoke("Say hello in one word.")
        print(f"Success! Response: {res.content}")
    except Exception as e:
        print(f"Error occurred: {e}")
    print(f"Time taken: {time.perf_counter() - start:.3f}s")

if __name__ == "__main__":
    import asyncio
    asyncio.run(main())
