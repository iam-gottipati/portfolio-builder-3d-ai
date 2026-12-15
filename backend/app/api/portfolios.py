from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.portfolio import Portfolio
from app.models.resume import Resume
from app.models.user import User
from app.schemas.portfolio import (
    PortfolioGenerateRequest,
    PortfolioPublishRequest,
    PortfolioResponse,
    PortfolioUpdateRequest,
)
from app.schemas.resume import ResumeData
from app.services.ai_service import enhance_portfolio_copy_with_ai
from app.services.portfolio_generator import (
    THEME_PRESETS,
    build_default_customization,
    build_portfolio_content,
    ensure_unique_slug,
)
from app.services.storage import save_avatar_image

router = APIRouter(prefix="/api/portfolios", tags=["Portfolios"])


def _get_owned_portfolio(db: Session, portfolio_id: int, user_id: int) -> Portfolio:
    portfolio = db.query(Portfolio).filter(Portfolio.id == portfolio_id, Portfolio.user_id == user_id).first()
    if not portfolio:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Portfolio not found.")
    return portfolio


@router.post("/generate", response_model=PortfolioResponse, status_code=status.HTTP_201_CREATED)
async def generate_portfolio(
    payload: PortfolioGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = (
        db.query(Resume)
        .filter(Resume.id == payload.resume_id, Resume.user_id == current_user.id)
        .first()
    )
    if not resume or not resume.parsed_data:
        raise HTTPException(status_code=404, detail="Analyzed resume not found.")

    resume_data = ResumeData.model_validate(resume.parsed_data)
    ai_copy = await enhance_portfolio_copy_with_ai(resume_data, db=db, user_id=current_user.id)

    content_data = build_portfolio_content(resume_data, ai_copy)
    customization = build_default_customization(payload.theme)

    owner_name = resume_data.full_name or current_user.full_name or "portfolio"
    title = payload.title or f"{owner_name} — 3D Portfolio"
    desired_slug = payload.slug or owner_name
    unique_slug = ensure_unique_slug(db, desired_slug)

    seo_title = f"{owner_name} | {resume_data.professional_headline or '3D Interactive Portfolio'}"
    seo_desc = (resume_data.profile_summary or ai_copy.get("hero_tagline", ""))[:280]

    portfolio = Portfolio(
        user_id=current_user.id,
        resume_id=resume.id,
        title=title,
        slug=unique_slug,
        theme=payload.theme,
        content_data=content_data,
        customization=customization,
        seo_title=seo_title,
        seo_description=seo_desc,
    )
    db.add(portfolio)
    db.commit()
    db.refresh(portfolio)
    return portfolio


@router.get("", response_model=List[PortfolioResponse])
def list_my_portfolios(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Portfolio)
        .filter(Portfolio.user_id == current_user.id)
        .order_by(Portfolio.updated_at.desc())
        .all()
    )


@router.get("/{portfolio_id}", response_model=PortfolioResponse)
def get_portfolio(
    portfolio_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _get_owned_portfolio(db, portfolio_id, current_user.id)


@router.patch("/{portfolio_id}", response_model=PortfolioResponse)
def update_portfolio(
    portfolio_id: int,
    payload: PortfolioUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    portfolio = _get_owned_portfolio(db, portfolio_id, current_user.id)

    if payload.title is not None:
        portfolio.title = payload.title.strip()
    if payload.slug is not None and payload.slug.strip():
        portfolio.slug = ensure_unique_slug(db, payload.slug, exclude_portfolio_id=portfolio.id)
    if payload.theme is not None and payload.theme != portfolio.theme:
        portfolio.theme = payload.theme
        # Update colors/style preset when switching template if customization wasn't explicitly overridden
        if payload.customization is None:
            preset = THEME_PRESETS.get(payload.theme, {})
            updated_custom = dict(portfolio.customization or {})
            updated_custom.update(preset)
            portfolio.customization = updated_custom
    if payload.content_data is not None:
        portfolio.content_data = payload.content_data
    if payload.customization is not None:
        portfolio.customization = payload.customization.model_dump()
    if payload.seo_title is not None:
        portfolio.seo_title = payload.seo_title
    if payload.seo_description is not None:
        portfolio.seo_description = payload.seo_description
    if payload.custom_domain is not None:
        portfolio.custom_domain = payload.custom_domain.strip() or None

    db.commit()
    db.refresh(portfolio)
    return portfolio


@router.post("/{portfolio_id}/avatar")
async def upload_portfolio_avatar(
    portfolio_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    portfolio = _get_owned_portfolio(db, portfolio_id, current_user.id)
    avatar_url = await save_avatar_image(current_user.id, file)
    updated_custom = dict(portfolio.customization or {})
    updated_custom["avatar_url"] = avatar_url
    portfolio.customization = updated_custom
    db.commit()
    db.refresh(portfolio)
    return {"avatar_url": avatar_url, "portfolio": portfolio}


@router.post("/{portfolio_id}/publish", response_model=PortfolioResponse)
def publish_portfolio(
    portfolio_id: int,
    payload: PortfolioPublishRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    portfolio = _get_owned_portfolio(db, portfolio_id, current_user.id)
    if payload.slug and payload.slug.strip():
        portfolio.slug = ensure_unique_slug(db, payload.slug, exclude_portfolio_id=portfolio.id)
    portfolio.is_published = payload.is_published
    if payload.is_published and not portfolio.published_at:
        portfolio.published_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(portfolio)
    return portfolio


@router.post("/{portfolio_id}/duplicate", response_model=PortfolioResponse, status_code=status.HTTP_201_CREATED)
def duplicate_portfolio(
    portfolio_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    source = _get_owned_portfolio(db, portfolio_id, current_user.id)
    new_slug = ensure_unique_slug(db, f"{source.slug}-copy")
    clone = Portfolio(
        user_id=current_user.id,
        resume_id=source.resume_id,
        title=f"{source.title} (Copy)",
        slug=new_slug,
        theme=source.theme,
        content_data=dict(source.content_data),
        customization=dict(source.customization),
        is_published=False,
        seo_title=source.seo_title,
        seo_description=source.seo_description,
    )
    db.add(clone)
    db.commit()
    db.refresh(clone)
    return clone


@router.delete("/{portfolio_id}", status_code=status.HTTP_200_OK)
def delete_portfolio(
    portfolio_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    portfolio = _get_owned_portfolio(db, portfolio_id, current_user.id)
    db.delete(portfolio)
    db.commit()
    return {"message": "Portfolio deleted successfully."}
