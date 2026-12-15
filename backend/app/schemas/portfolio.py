from datetime import datetime
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field

ThemeType = Literal[
    "futuristic_developer",
    "creative_professional",
    "minimal_professional",
    "space_explorer",
]

SectionId = Literal[
    "hero",
    "about",
    "skills",
    "experience",
    "projects",
    "education",
    "certifications",
    "achievements",
    "contact",
    "social_links",
]

DEFAULT_SECTION_ORDER: List[str] = [
    "hero",
    "about",
    "skills",
    "experience",
    "projects",
    "education",
    "certifications",
    "achievements",
    "contact",
    "social_links",
]


class PortfolioCustomization(BaseModel):
    primary_color: str = "#6366f1"
    accent_color: str = "#22d3ee"
    background_color: str = "#050816"
    text_color: str = "#f8fafc"
    font_family: str = "Space Grotesk"
    background_style: Literal["nebula", "grid", "gradient", "minimal"] = "nebula"
    animation_3d_enabled: bool = True
    animation_3d_style: Literal["orbital", "float", "pulse", "warp"] = "orbital"
    animation_3d_speed: float = Field(default=1.0, ge=0.2, le=3.0)
    avatar_url: str = ""
    section_order: List[str] = Field(default_factory=lambda: list(DEFAULT_SECTION_ORDER))
    hidden_sections: List[str] = Field(default_factory=list)
    custom_sections: List[Dict[str, Any]] = Field(default_factory=list)


class PortfolioGenerateRequest(BaseModel):
    resume_id: int
    theme: ThemeType = "futuristic_developer"
    title: Optional[str] = Field(None, max_length=255)
    slug: Optional[str] = Field(None, max_length=128)


class PortfolioUpdateRequest(BaseModel):
    title: Optional[str] = Field(None, max_length=255)
    slug: Optional[str] = Field(None, max_length=128)
    theme: Optional[ThemeType] = None
    content_data: Optional[Dict[str, Any]] = None
    customization: Optional[PortfolioCustomization] = None
    seo_title: Optional[str] = Field(None, max_length=255)
    seo_description: Optional[str] = Field(None, max_length=512)
    custom_domain: Optional[str] = Field(None, max_length=255)


class PortfolioPublishRequest(BaseModel):
    is_published: bool
    slug: Optional[str] = Field(None, max_length=128)


class PortfolioResponse(BaseModel):
    id: int
    user_id: int
    resume_id: Optional[int] = None
    title: str
    slug: str
    theme: str
    content_data: Dict[str, Any]
    customization: Dict[str, Any]
    is_published: bool
    custom_domain: Optional[str] = None
    views_count: int
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    published_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class PublicPortfolioResponse(BaseModel):
    slug: str
    title: str
    theme: str
    content_data: Dict[str, Any]
    customization: Dict[str, Any]
    views_count: int
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    published_at: Optional[datetime] = None
