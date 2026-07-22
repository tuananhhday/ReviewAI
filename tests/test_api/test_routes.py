import pytest


@pytest.mark.asyncio
async def test_health(client):
    response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"


@pytest.mark.asyncio
async def test_chat_empty_message(client):
    response = await client.post("/api/v1/chat", json={"message": ""})
    assert response.status_code == 422  # Validation error


@pytest.mark.asyncio
async def test_agent_status(client):
    response = await client.get("/api/v1/status")
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_chat_multi_agent_validation_empty(client):
    # Empty message should fail with 422 validation error as requested
    response = await client.post(
        "/api/v1/chat/multi-agent",
        json={
            "message": "   ",
            "hotel_id": "1",
            "user": {
                "user_id": "usr_test",
                "role": "operator"
            }
        }
    )
    assert response.status_code == 422
    
@pytest.mark.asyncio
async def test_chat_multi_agent_valid(client):
    # Valid message should complete with 200 OK
    response = await client.post(
        "/api/v1/chat/multi-agent",
        json={
            "message": "Hello AI",
            "hotel_id": "1",
            "user": {
                "user_id": "usr_test",
                "role": "operator"
            }
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "answer" in data
    assert "validation" in data
    assert "intent" in data
    assert "agent_path" in data



