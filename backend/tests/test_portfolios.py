from tests.conftest import make_sample_docx_bytes


def test_generate_customize_switch_theme_duplicate_publish_portfolio(client, auth_headers):
    docx_bytes = make_sample_docx_bytes()
    resume_res = client.post(
        "/api/resumes/upload",
        headers=auth_headers,
        files={"file": ("cv.docx", docx_bytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    resume_id = resume_res.json()["id"]

    gen = client.post(
        "/api/portfolios/generate",
        headers=auth_headers,
        json={"resume_id": resume_id, "theme": "futuristic_developer", "slug": "karthikeya"},
    )
    assert gen.status_code == 201
    portfolio = gen.json()
    pid = portfolio["id"]
    assert portfolio["slug"] == "karthikeya"
    assert portfolio["theme"] == "futuristic_developer"
    assert "hero" in portfolio["content_data"]
    assert "social_links" in portfolio["content_data"]

    # Switch theme without re-uploading resume
    switched = client.patch(
        f"/api/portfolios/{pid}",
        headers=auth_headers,
        json={"theme": "space_explorer"},
    )
    assert switched.status_code == 200
    assert switched.json()["theme"] == "space_explorer"
    assert switched.json()["customization"]["background_style"] == "nebula"

    # Duplicate
    dup = client.post(f"/api/portfolios/{pid}/duplicate", headers=auth_headers)
    assert dup.status_code == 201
    assert dup.json()["id"] != pid
    assert dup.json()["is_published"] is False

    # Publish original
    pub = client.post(
        f"/api/portfolios/{pid}/publish",
        headers=auth_headers,
        json={"is_published": True},
    )
    assert pub.status_code == 200
    assert pub.json()["is_published"] is True

    # Public access works & increments views
    public_res = client.get("/api/public/p/karthikeya")
    assert public_res.status_code == 200
    assert public_res.json()["views_count"] == 1
    assert public_res.json()["theme"] == "space_explorer"

    # Delete duplicate
    del_res = client.delete(f"/api/portfolios/{dup.json()['id']}", headers=auth_headers)
    assert del_res.status_code == 200
