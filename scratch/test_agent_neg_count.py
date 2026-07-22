import asyncio
from src.agents.graph import agent

async def main():
    config = {'configurable': {'thread_id': 'test-session-final'}}
    await agent.aupdate_state(config, {'hotel_id': '9086'})
    res = await agent.ainvoke({'query': 'Hiện tại khách sạn có bao nhiêu đánh giá tiêu cực'}, config=config)
    print('Response:')
    print(res.get('response'))

if __name__ == "__main__":
    asyncio.run(main())
