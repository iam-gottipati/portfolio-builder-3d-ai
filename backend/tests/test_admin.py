from tests.conftest import make_sample_docx_bytes


def test_admin_dashboard_and_permissions(client, auth_headers, admin_headers):
    # Regular user is blocked from admin endpoints
    forbidden = client.get("/api/admin/dashboard", headers=auth_headers)
    assert forbidden.status_code == 403

    # Regular user uploads resume & generates portfolio so AI logs & counts exist
    docx_bytes = make_sample_docx_bytes()
    resume_id = client.post(
        "/api/resumes/upload",
        headers=auth_headers,
        files={"file": ("cv.docx", docx_bytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    ).json()["id"]
    client.post(
        "/api/portfolios/generate",
        headers=auth_headers,
        json={"resume_id": resume_id, "theme": "creative_professional"},
    )

    dash = client.get("/api/admin/dashboard", headers=admin_headers)
    assert dash.status_code == 200
    body = dash.json()
    assert body["stats"]["total_users"] >= 2
    assert body["stats"]["total_resumes"] == 1
    assert body["stats"]["total_portfolios"] == 1
    assert body["stats"]["total_ai_requests"] >= 2
    assert len(body["recent_ai_logs"]) >= 2
