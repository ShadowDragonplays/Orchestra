import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_register_and_login_flow(client: AsyncClient):
    # 1. Register new user
    register_payload = {
        "email": "testuser@example.com",
        "password": "Password123!",
        "full_name": "Test User",
        "role": "customer",
    }
    response = await client.post("/api/v1/auth/register", json=register_payload)
    assert response.status_code == 201
    data = response.json()
    assert data["user"]["email"] == "testuser@example.com"
    assert "tokens" in data
    assert "access_token" in data["tokens"]

    # 2. Login user
    login_payload = {
        "email": "testuser@example.com",
        "password": "Password123!",
    }
    login_res = await client.post("/api/v1/auth/login", json=login_payload)
    assert login_res.status_code == 200
    login_data = login_res.json()
    access_token = login_data["tokens"]["access_token"]
    refresh_token = login_data["tokens"]["refresh_token"]

    # 3. Access profile with token
    profile_res = await client.get(
        "/api/v1/auth/profile",
        headers={"Authorization": f"Bearer {access_token}"},
    )
    assert profile_res.status_code == 200
    assert profile_res.json()["email"] == "testuser@example.com"

    # 4. Refresh token
    refresh_res = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": refresh_token},
    )
    assert refresh_res.status_code == 200
    assert "access_token" in refresh_res.json()
