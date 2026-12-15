from tests.conftest import make_sample_docx_bytes


def test_upload_parse_review_replace_delete_resume(client, auth_headers):
    docx_bytes = make_sample_docx_bytes()
    upload = client.post(
        "/api/resumes/upload",
        headers=auth_headers,
        files={"file": ("karthikeya_resume.docx", docx_bytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert upload.status_code == 201
    resume = upload.json()
    resume_id = resume["id"]
    parsed = resume["parsed_data"]

    assert parsed["full_name"] == "Karthikeya Sharma"
    assert parsed["contact"]["email"] == "karthikeya@example.com"
    assert "Python" in parsed["technical_skills"]
    assert len(parsed["work_experience"]) >= 1
    assert len(parsed["education"]) >= 1
    assert len(parsed["certifications"]) >= 1
    assert len(parsed["achievements"]) >= 1
    # Verify anti-hallucination: only things in the resume appear
    assert parsed["work_experience"][0]["company"] == "Nebula Labs"

    # Update parsed JSON after review
    parsed["professional_headline"] = "Principal 3D Systems Architect"
    upd = client.put(
        f"/api/resumes/{resume_id}/parsed",
        headers=auth_headers,
        json={"parsed_data": parsed},
    )
    assert upd.status_code == 200
    assert upd.json()["parsed_data"]["professional_headline"] == "Principal 3D Systems Architect"

    # Replace resume
    new_docx = make_sample_docx_bytes(["Karthikeya Sharma", "Staff Engineer", "Summary", "Updated summary text."])
    rep = client.put(
        f"/api/resumes/{resume_id}/replace",
        headers=auth_headers,
        files={"file": ("updated.docx", new_docx, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert rep.status_code == 200
    assert "Updated summary text." in rep.json()["raw_text"]

    # Delete resume
    dele = client.delete(f"/api/resumes/{resume_id}", headers=auth_headers)
    assert dele.status_code == 200
    get_after = client.get(f"/api/resumes/{resume_id}", headers=auth_headers)
    assert get_after.status_code == 404


def test_rejects_invalid_file_type_and_fake_pdf(client, auth_headers):
    bad_ext = client.post(
        "/api/resumes/upload",
        headers=auth_headers,
        files={"file": ("malware.exe", b"MZ\x90\x00", "application/octet-stream")},
    )
    assert bad_ext.status_code == 400

    fake_pdf = client.post(
        "/api/resumes/upload",
        headers=auth_headers,
        files={"file": ("fake.pdf", b"NOT_A_REAL_PDF_CONTENT", "application/pdf")},
    )
    assert fake_pdf.status_code == 400
