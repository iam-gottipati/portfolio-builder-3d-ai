from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class ContactInfo(BaseModel):
    email: str = ""
    phone: str = ""
    location: str = ""
    website: str = ""


class SocialLinks(BaseModel):
    linkedin: str = ""
    github: str = ""
    twitter: str = ""
    dribbble: str = ""
    behance: str = ""
    other: List[str] = Field(default_factory=list)


class WorkExperienceItem(BaseModel):
    role: str = ""
    company: str = ""
    location: str = ""
    start_date: str = ""
    end_date: str = ""
    highlights: List[str] = Field(default_factory=list)


class EducationItem(BaseModel):
    degree: str = ""
    institution: str = ""
    location: str = ""
    graduation_year: str = ""
    gpa: str = ""
    details: str = ""


class ProjectItem(BaseModel):
    name: str = ""
    description: str = ""
    technologies: List[str] = Field(default_factory=list)
    url: str = ""
    highlights: List[str] = Field(default_factory=list)


class CertificationItem(BaseModel):
    name: str = ""
    issuer: str = ""
    date: str = ""
    credential_url: str = ""


class ResumeData(BaseModel):
    full_name: str = ""
    professional_headline: str = ""
    profile_summary: str = ""
    contact: ContactInfo = Field(default_factory=ContactInfo)
    skills: List[str] = Field(default_factory=list)
    technical_skills: List[str] = Field(default_factory=list)
    work_experience: List[WorkExperienceItem] = Field(default_factory=list)
    education: List[EducationItem] = Field(default_factory=list)
    projects: List[ProjectItem] = Field(default_factory=list)
    certifications: List[CertificationItem] = Field(default_factory=list)
    achievements: List[str] = Field(default_factory=list)
    social_links: SocialLinks = Field(default_factory=SocialLinks)


class ResumeResponse(BaseModel):
    id: int
    original_filename: str
    file_type: str
    file_size: int
    raw_text: str
    parsed_data: Optional[ResumeData] = None
    analysis_status: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ResumeUpdateParsedRequest(BaseModel):
    parsed_data: ResumeData
