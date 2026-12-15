import re
import uuid
from typing import Any, Dict

from sqlalchemy.orm import Session

from app.models.portfolio import Portfolio
from app.schemas.portfolio import DEFAULT_SECTION_ORDER, PortfolioCustomization
from app.schemas.resume import ResumeData

THEME_PRESETS: Dict[str, Dict[str, Any]] = {
    "futuristic_developer": {
        "primary_color": "#6366f1",
        "accent_color": "#22d3ee",
        "background_color": "#050816",
        "text_color": "#f8fafc",
        "font_family": "Space Grotesk",
        "background_style": "grid",
        "animation_3d_enabled": True,
        "animation_3d_style": "orbital",
        "animation_3d_speed": 1.0,
    },
    "creative_professional": {
        "primary_color": "#ec4899",
        "accent_color": "#f59e0b",
        "background_color": "#120824",
        "text_color": "#fdf4ff",
        "font_family": "Outfit",
        "background_style": "gradient",
        "animation_3d_enabled": True,
        "animation_3d_style": "float",
        "animation_3d_speed": 1.1,
    },
    "minimal_professional": {
        "primary_color": "#0f172a",
        "accent_color": "#3b82f6",
        "background_color": "#f8fafc",
        "text_color": "#0f172a",
        "font_family": "Inter",
        "background_style": "minimal",
        "animation_3d_enabled": True,
        "animation_3d_style": "pulse",
        "animation_3d_speed": 0.7,
    },
    "space_explorer": {
        "primary_color": "#8b5cf6",
        "accent_color": "#38bdf8",
        "background_color": "#02040a",
        "text_color": "#e2e8f0",
        "font_family": "Space Grotesk",
        "background_style": "nebula",
        "animation_3d_enabled": True,
        "animation_3d_style": "warp",
        "animation_3d_speed": 1.0,
    },
}


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower().strip()).strip("-")
    return slug[:64] or f"portfolio-{uuid.uuid4().hex[:6]}"


def ensure_unique_slug(db: Session, desired_slug: str, exclude_portfolio_id: int | None = None) -> str:
    base = slugify(desired_slug)
    candidate = base
    counter = 1
    while True:
        q = db.query(Portfolio).filter(Portfolio.slug == candidate)
        if exclude_portfolio_id is not None:
            q = q.filter(Portfolio.id != exclude_portfolio_id)
        if q.first() is None:
            return candidate
        counter += 1
        candidate = f"{base}-{counter}"


def build_default_customization(theme: str) -> Dict[str, Any]:
    preset = THEME_PRESETS.get(theme, THEME_PRESETS["futuristic_developer"])
    custom = PortfolioCustomization(
        **preset,
        section_order=list(DEFAULT_SECTION_ORDER),
        hidden_sections=[],
        custom_sections=[],
    )
    return custom.model_dump()


def build_portfolio_content(resume: ResumeData, ai_copy: Dict[str, Any]) -> Dict[str, Any]:
    """Build complete 10-section portfolio JSON strictly from verified ResumeData + grounded AI copy."""
    return {
        "hero": {
            "eyebrow": ai_copy.get("hero_eyebrow", "Interactive 3D Portfolio"),
            "full_name": resume.full_name or "Portfolio",
            "headline": resume.professional_headline,
            "tagline": ai_copy.get("hero_tagline", resume.profile_summary),
            "cta_primary": ai_copy.get("hero_cta_primary", "Explore My Work"),
            "location": resume.contact.location,
        },
        "about": {
            "heading": ai_copy.get("about_heading", "About Me"),
            "bio": ai_copy.get("about_bio", resume.profile_summary),
            "highlights": [],
        },
        "skills": {
            "heading": "Skills & Technologies",
            "technical_skills": resume.technical_skills,
            "general_skills": resume.skills,
        },
        "experience": {
            "heading": "Work Experience",
            "items": [item.model_dump() for item in resume.work_experience],
        },
        "projects": {
            "heading": "Featured Projects",
            "items": [item.model_dump() for item in resume.projects],
        },
        "education": {
            "heading": "Education",
            "items": [item.model_dump() for item in resume.education],
        },
        "certifications": {
            "heading": "Certifications",
            "items": [item.model_dump() for item in resume.certifications],
        },
        "achievements": {
            "heading": "Achievements & Honors",
            "items": resume.achievements,
        },
        "contact": {
            "heading": ai_copy.get("contact_heading", "Get In Touch"),
            "subheading": ai_copy.get("contact_subheading", ""),
            "email": resume.contact.email,
            "phone": resume.contact.phone,
            "location": resume.contact.location,
            "website": resume.contact.website,
        },
        "social_links": resume.social_links.model_dump(),
    }
