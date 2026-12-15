import io
import os
import shutil
import tempfile

import pytest
from docx import Document
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

os.environ["ENVIRONMENT"] = "development"
os.environ["DATABASE_URL"] = "sqlite:///./test_portfolio_ai.db"
os.environ["AI_PROVIDER"] = "local_fallback"

from app.core.config import get_settings
from app.core.database import Base, get_db
from app.core.security import get_password_hash
from app.main import app
from app.models.user import User

TEST_UPLOAD_DIR = tempfile.mkdtemp(prefix="portfolio_uploads_")
get_settings.cache_clear()
settings = get_settings()
settings.UPLOAD_DIR = TEST_UPLOAD_DIR

SQLALCHEMY_DATABASE_URL = "sqlite:///./test_portfolio_ai.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="session", autouse=True)
def cleanup_uploads():
    yield
    shutil.rmtree(TEST_UPLOAD_DIR, ignore_errors=True)
    if os.path.exists("test_portfolio_ai.db"):
        try:
            os.remove("test_portfolio_ai.db")
        except OSError:
            pass


@pytest.fixture
def db_session():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def make_sample_docx_bytes(text_lines=None) -> bytes:
    doc = Document()
    lines = text_lines or [
        "Karthikeya Sharma",
        "Senior Full-Stack & 3D Web Engineer",
        "karthikeya@example.com | +1 555-234-5678 | https://github.com/karthikeya | https://linkedin.com/in/karthikeya",
        "Summary",
        "Engineer focused on interactive WebGL experiences and distributed Python APIs.",
        "Skills",
        "Python, FastAPI, React, TypeScript, Three.js, PostgreSQL, Docker, AWS",
        "Work Experience",
        "Senior Software Engineer | Nebula Labs | Jan 2022 - Present",
        "- Built real-time 3D web visualization engines in React Three Fiber.",
        "- Scaled FastAPI microservices handling 50k daily requests.",
        "Projects",
        "3D Mesh Studio | React, Three.js, FastAPI",
        "- Created an in-browser procedural geometry workbench.",
        "Education",
        "B.Tech in Computer Science | IIIT Hyderabad | 2020",
        "Certifications",
        "AWS Certified Solutions Architect | Amazon Web Services | 2023",
        "Achievements",
        "- Winner of Global WebGL Hackathon 2023",
    ]
    for line in lines:
        doc.add_paragraph(line)
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


@pytest.fixture
def auth_headers(client):
    client.post(
        "/api/auth/register",
        json={"email": "karthikeya@example.com", "full_name": "Karthikeya Sharma", "password": "Password123!"},
    )
    res = client.post(
        "/api/auth/login",
        json={"email": "karthikeya@example.com", "password": "Password123!"},
    )
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def admin_headers(client, db_session):
    admin = User(
        email="admin@portfolioai.com",
        full_name="Admin User",
        hashed_password=get_password_hash("AdminPass123!"),
        role="admin",
    )
    db_session.add(admin)
    db_session.commit()
    res = client.post(
        "/api/auth/login",
        json={"email": "admin@portfolioai.com", "password": "AdminPass123!"},
    )
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
