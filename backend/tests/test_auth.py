def test_register_login_refresh_and_me(client):
    reg = client.post(
        "/api/auth/register",
        json={"email": "alice@example.com", "full_name": "Alice Vance", "password": "StrongPassword1!"},
    )
    assert reg.status_code == 201
    assert reg.json()["email"] == "alice@example.com"

    # Duplicate email fails
    dup = client.post(
        "/api/auth/register",
        json={"email": "alice@example.com", "full_name": "Alice Vance", "password": "StrongPassword1!"},
    )
    assert dup.status_code == 409

    login = client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "StrongPassword1!"},
    )
    assert login.status_code == 200
    tokens = login.json()
    assert "access_token" in tokens
    assert "refresh_token" in tokens

    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {tokens['access_token']}"})
    assert me.status_code == 200
    assert me.json()["full_name"] == "Alice Vance"

    refreshed = client.post("/api/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
    assert refreshed.status_code == 200
    assert "access_token" in refreshed.json()


def test_forgot_and_reset_password(client):
    client.post(
        "/api/auth/register",
        json={"email": "bob@example.com", "full_name": "Bob Ross", "password": "OldPassword1!"},
    )
    forgot = client.post("/api/auth/forgot-password", json={"email": "bob@example.com"})
    assert forgot.status_code == 200
    reset_token = forgot.json()["dev_reset_token"]

    reset = client.post(
        "/api/auth/reset-password",
        json={"token": reset_token, "new_password": "NewPassword2!"},
    )
    assert reset.status_code == 200

    old_login = client.post("/api/auth/login", json={"email": "bob@example.com", "password": "OldPassword1!"})
    assert old_login.status_code == 401

    new_login = client.post("/api/auth/login", json={"email": "bob@example.com", "password": "NewPassword2!"})
    assert new_login.status_code == 200


def test_delete_account_removes_user(client, auth_headers):
    res = client.delete("/api/auth/me", headers=auth_headers)
    assert res.status_code == 200
    me = client.get("/api/auth/me", headers=auth_headers)
    assert me.status_code == 401
