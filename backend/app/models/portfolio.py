from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, JSON, String
from sqlalchemy.orm import relationship

from app.core.database import Base


class Portfolio(Base):
    __tablename__ = "portfolios"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id", ondelete="SET NULL"), nullable=True, index=True)

    title = Column(String(255), nullable=False)
    slug = Column(String(128), unique=True, index=True, nullable=False)
    theme = Column(String(64), default="futuristic_developer", nullable=False)
    # Themes: futuristic_developer | creative_professional | minimal_professional | space_explorer

    content_data = Column(JSON, nullable=False)
    customization = Column(JSON, nullable=False)

    is_published = Column(Boolean, default=False, nullable=False, index=True)
    custom_domain = Column(String(255), nullable=True)
    views_count = Column(Integer, default=0, nullable=False)
    seo_title = Column(String(255), nullable=True)
    seo_description = Column(String(512), nullable=True)

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    published_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="portfolios")
    resume = relationship("Resume", back_populates="portfolios")
    views = relationship("PortfolioView", back_populates="portfolio", cascade="all, delete-orphan")
