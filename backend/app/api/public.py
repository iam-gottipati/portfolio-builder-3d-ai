import hashlib
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.models.analytics import PortfolioView
from app.models.portfolio import Portfolio
from app.schemas.portfolio import PublicPortfolioResponse
from app.services.portfolio_generator import THEME_PRESETS

router = APIRouter(prefix="/api", tags=["Public"])
settings = get_settings()


@router.get("/health")
def health_check():
    return {"status": "healthy", "service": settings.APP_NAME}


@router.get("/public/themes")
def list_themes():
    return {
        "themes": [
            {
                "id": "futuristic_developer",
                "name": "Futuristic Developer",
                "description": "Dark neon workspace with floating 3D geometric tech polyhedra and animated code aesthetics.",
                "preset": THEME_PRESETS["futuristic_developer"],
            },
            {
                "id": "creative_professional",
                "name": "Creative Professional",
                "description": "Vibrant gradient lighting, smooth orbital 3D sculptures, and expressive editorial layout.",
                "preset": THEME_PRESETS["creative_professional"],
            },
            {
                "id": "minimal_professional",
                "name": "Minimal Professional",
                "description": "Refined Apple-inspired light canvas with architectural 3D glass rings and crisp typography.",
                "preset": THEME_PRESETS["minimal_professional"],
            },
            {
                "id": "space_explorer",
                "name": "Space Explorer",
                "description": "Deep-space 3D starfield, orbiting planets, and futuristic cosmic navigation.",
                "preset": THEME_PRESETS["space_explorer"],
            },
        ]
    }


@router.get("/public/p/{slug}", response_model=PublicPortfolioResponse)
def get_public_portfolio(slug: str, request: Request, db: Session = Depends(get_db)):
    portfolio = (
        db.query(Portfolio)
        .filter(Portfolio.slug == slug, Portfolio.is_published.is_(True))
        .first()
    )
    if not portfolio:
        raise HTTPException(status_code=404, detail="Published portfolio not found.")

    client_ip = request.client.host if request.client else "unknown"
    ip_hash = hashlib.sha256(client_ip.encode("utf-8")).hexdigest()[:32]

    portfolio.views_count = (portfolio.views_count or 0) + 1
    view = PortfolioView(
        portfolio_id=portfolio.id,
        visitor_ip_hash=ip_hash,
        user_agent=(request.headers.get("user-agent") or "")[:500],
        referrer=(request.headers.get("referer") or "")[:500],
    )
    db.add(view)
    db.commit()
    db.refresh(portfolio)

    return PublicPortfolioResponse(
        slug=portfolio.slug,
        title=portfolio.title,
        theme=portfolio.theme,
        content_data=portfolio.content_data,
        customization=portfolio.customization,
        views_count=portfolio.views_count,
        seo_title=portfolio.seo_title,
        seo_description=portfolio.seo_description,
        published_at=portfolio.published_at,
    )


@router.get("/public/meta/{slug}")
def get_public_seo_meta(slug: str, db: Session = Depends(get_db)):
    portfolio = (
        db.query(Portfolio)
        .filter(Portfolio.slug == slug, Portfolio.is_published.is_(True))
        .first()
    )
    if not portfolio:
        raise HTTPException(status_code=404, detail="Published portfolio not found.")
    hero = (portfolio.content_data or {}).get("hero", {})
    return {
        "title": portfolio.seo_title or portfolio.title,
        "description": portfolio.seo_description or hero.get("tagline", ""),
        "slug": portfolio.slug,
        "theme": portfolio.theme,
    }


@router.get("/public/avatars/{user_id}/{filename}")
def serve_avatar(user_id: int, filename: str):
    safe_name = Path(filename).name
    avatar_root = (Path(settings.UPLOAD_DIR).resolve() / "avatars" / str(user_id)).resolve()
    target = (avatar_root / safe_name).resolve()
    if not str(target).startswith(str(avatar_root)) or not target.is_file():
        raise HTTPException(status_code=404, detail="Avatar not found.")
    return FileResponse(target)
