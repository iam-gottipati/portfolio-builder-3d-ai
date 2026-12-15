from tests.conftest import make_sample_docx_bytes


def test_cross_user_isolation_and_unpublished_privacy(client, auth_headers):
    # User 1 uploads resume and creates an unpublished portfolio
    docx_bytes = make_sample_docx_bytes()
    resume_id = client.post(
        "/api/resumes/upload",
        headers=auth_headers,
        files={"file": ("cv.docx", docx_bytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    ).json()["id"]

    pid = client.post(
        "/api/portfolios/generate",
        headers=auth_headers,
        json={"resume_id": resume_id, "theme": "minimal_professional", "slug": "private-slug"},
    ).json()["id"]

    # Unpublished portfolio is NOT accessible publicly
    pub_res = client.get("/api/public/p/private-slug")
    assert pub_res.status_code == 404

    # Register user 2
    client.post(
        "/api/auth/register",
        json={"email": "intruder@example.com", "full_name": "Intruder", "password": "Password123!"},
    )
    user2_token = client.post(
        "/api/auth/login",
        json={"email": "intruder@example.com", "password": "Password123!"},
    ).json()["access_token"]
    u2_headers = {"Authorization": f"Bearer {user2_token}"}

    # User 2 cannot read/download/delete User 1's resume or portfolio
    assert client.get(f"/api/resumes/{resume_id}", headers=u2_headers).status_code == 404
    assert client.get(f"/api/resumes/{resume_id}/download", headers=u2_headers).status_code == 404
    assert client.delete(f"/api/resumes/{resume_id}", headers=u2_headers).status_code == 404
    assert client.get(f"/api/portfolios/{pid}", headers=u2_headers).status_code == 404
    assert client.delete(f"/api/portfolios/{pid}", headers=u2_headers).status_code == 404
