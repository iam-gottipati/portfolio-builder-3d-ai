import json
import re
import time
from typing import Any, Dict, List, Optional, Tuple

import httpx
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.analytics import AIUsageLog
from app.schemas.resume import (
    CertificationItem,
    ContactInfo,
    EducationItem,
    ProjectItem,
    ResumeData,
    SocialLinks,
    WorkExperienceItem,
)

settings = get_settings()

ANTI_HALLUCINATION_PROMPT = """You are an exact, structured resume extraction engine.
CRITICAL RULE: Extract ONLY information explicitly present in the provided resume text.
NEVER invent, guess, extrapolate, or fabricate qualifications, companies, job titles, dates, projects, certifications, skills, or achievements that are not in the resume text.
If a field is not present in the resume, leave it as an empty string "" or empty array [].
Return ONLY valid JSON matching this exact schema:
{
  "full_name": "",
  "professional_headline": "",
  "profile_summary": "",
  "contact": {"email": "", "phone": "", "location": "", "website": ""},
  "skills": [],
  "technical_skills": [],
  "work_experience": [{"role": "", "company": "", "location": "", "start_date": "", "end_date": "", "highlights": []}],
  "education": [{"degree": "", "institution": "", "location": "", "graduation_year": "", "gpa": "", "details": ""}],
  "projects": [{"name": "", "description": "", "technologies": [], "url": "", "highlights": []}],
  "certifications": [{"name": "", "issuer": "", "date": "", "credential_url": ""}],
  "achievements": [],
  "social_links": {"linkedin": "", "github": "", "twitter": "", "dribbble": "", "behance": "", "other": []}
}"""


def _strip_code_fences(raw: str) -> str:
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    return cleaned.strip()


def deterministic_parse_resume(raw_text: str) -> ResumeData:
    """Strictly extract structured fields directly from resume text without inventing facts."""
    lines = [line.strip() for line in raw_text.splitlines() if line.strip()]
    full_text = "\n".join(lines)

    # Contact info via regex
    email_match = re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", full_text)
    phone_match = re.search(r"(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)?\d{3}[\s.-]?\d{4}", full_text)
    urls = re.findall(r"https?://[^\s,;|)]+|(?:www\.)[^\s,;|)]+", full_text)

    linkedin = ""
    github = ""
    twitter = ""
    dribbble = ""
    behance = ""
    website = ""
    other_links: List[str] = []
    for url in urls:
        lower = url.lower()
        if "linkedin.com" in lower and not linkedin:
            linkedin = url
        elif "github.com" in lower and not github:
            github = url
        elif ("twitter.com" in lower or "x.com" in lower) and not twitter:
            twitter = url
        elif "dribbble.com" in lower and not dribbble:
            dribbble = url
        elif "behance.net" in lower and not behance:
            behance = url
        elif not website:
            website = url
        else:
            other_links.append(url)

    # Infer full name from top lines if not a heading or contact line
    full_name = ""
    headline = ""
    for line in lines[:5]:
        if "@" in line or "http" in line.lower() or re.search(r"\d{4}", line):
            continue
        if not full_name and len(line.split()) <= 5:
            full_name = line
        elif full_name and not headline and len(line) <= 100 and not line.lower().startswith(("summary", "experience", "skills", "education")):
            headline = line
            break

    # Section splitter based on common resume headers
    section_headers = {
        "summary": re.compile(r"^(?:professional\s+)?(?:summary|profile|about(?:\s+me)?|objective)\b[:\s]*$", re.I),
        "skills": re.compile(r"^(?:technical\s+)?skills(?:\s*&\s*technologies)?|technologies|core\s+competencies\b[:\s]*$", re.I),
        "experience": re.compile(r"^(?:work\s+|professional\s+)?experience|employment(?:\s+history)?\b[:\s]*$", re.I),
        "projects": re.compile(r"^(?:key\s+|selected\s+)?projects\b[:\s]*$", re.I),
        "education": re.compile(r"^education|academic\s+background\b[:\s]*$", re.I),
        "certifications": re.compile(r"^certifications?|licenses?\b[:\s]*$", re.I),
        "achievements": re.compile(r"^achievements?|awards?|honors?\b[:\s]*$", re.I),
    }

    sections: Dict[str, List[str]] = {k: [] for k in section_headers}
    current_section: Optional[str] = None

    for line in lines:
        matched_section = None
        clean_header = line.rstrip(":").strip()
        for sec_name, pattern in section_headers.items():
            if pattern.match(clean_header):
                matched_section = sec_name
                break
        if matched_section:
            current_section = matched_section
            continue
        if current_section:
            sections[current_section].append(line)

    profile_summary = " ".join(sections["summary"]).strip()

    # Parse skills strictly from skills section lines
    skills_raw = " , ".join(sections["skills"])
    split_skills = [
        re.sub(r"^[•\-*▪]+\s*", "", s).strip()
        for s in re.split(r"[,|•·/;\n]+", skills_raw)
    ]
    # Remove label prefixes like "Languages:" while keeping actual skill items
    cleaned_skills: List[str] = []
    for item in split_skills:
        if ":" in item:
            _, rest = item.split(":", 1)
            for sub in rest.split(","):
                s = sub.strip()
                if s and len(s) <= 45 and s not in cleaned_skills:
                    cleaned_skills.append(s)
        elif item and len(item) <= 45 and item not in cleaned_skills:
            cleaned_skills.append(item)

    tech_keywords = {
        "python", "javascript", "typescript", "react", "next.js", "vue", "angular",
        "node", "node.js", "fastapi", "django", "flask", "postgresql", "mysql", "mongodb",
        "redis", "docker", "kubernetes", "aws", "gcp", "azure", "terraform", "git",
        "three.js", "tailwind", "graphql", "rest", "java", "c++", "go", "rust", "pytorch",
        "tensorflow", "sql", "linux", "ci/cd", "github actions", "html", "css",
    }
    technical_skills = [s for s in cleaned_skills if s.lower() in tech_keywords or any(k in s.lower() for k in tech_keywords)]
    soft_or_general_skills = [s for s in cleaned_skills if s not in technical_skills]

    # Parse work experience entries
    work_experience: List[WorkExperienceItem] = []
    current_exp: Optional[WorkExperienceItem] = None
    date_pattern = re.compile(r"((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|\d{4})\s*[-–—to]+\s*((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|\d{4}|Present|Current)", re.I)

    for line in sections["experience"]:
        is_bullet = line.startswith(("•", "-", "*", "▪"))
        clean_line = re.sub(r"^[•\-*▪]+\s*", "", line).strip()
        date_match = date_pattern.search(clean_line)
        if not is_bullet and (date_match or "|" in clean_line or " at " in clean_line.lower() or " — " in clean_line or " - " in clean_line):
            if current_exp:
                work_experience.append(current_exp)
            start_d, end_d = ("", "")
            header_text = clean_line
            if date_match:
                start_d, end_d = date_match.group(1), date_match.group(2)
                header_text = clean_line[: date_match.start()].strip(" |–—-,")
            parts = [p.strip() for p in re.split(r"\s*[|@–—]\s*|\s+at\s+|\s+-\s+", header_text) if p.strip()]
            role = parts[0] if parts else header_text
            company = parts[1] if len(parts) > 1 else ""
            location = parts[2] if len(parts) > 2 else ""
            current_exp = WorkExperienceItem(
                role=role,
                company=company,
                location=location,
                start_date=start_d,
                end_date=end_d,
                highlights=[],
            )
        else:
            if current_exp is None:
                current_exp = WorkExperienceItem(role=clean_line, highlights=[])
            else:
                current_exp.highlights.append(clean_line)
    if current_exp:
        work_experience.append(current_exp)

    # Parse education
    education: List[EducationItem] = []
    for line in sections["education"]:
        clean_line = re.sub(r"^[•\-*▪]+\s*", "", line).strip()
        year_match = re.search(r"\b(19|20)\d{2}(?:\s*[-–—]\s*(?:(19|20)\d{2}|Present))?\b", clean_line)
        grad_year = year_match.group(0) if year_match else ""
        parts = [p.strip() for p in re.split(r"\s*[|–—]\s*|\s+-\s+", re.sub(r"\b(19|20)\d{2}.*$", "", clean_line)) if p.strip()]
        if parts:
            education.append(
                EducationItem(
                    degree=parts[0],
                    institution=parts[1] if len(parts) > 1 else "",
                    location=parts[2] if len(parts) > 2 else "",
                    graduation_year=grad_year,
                )
            )

    # Parse projects
    projects: List[ProjectItem] = []
    current_proj: Optional[ProjectItem] = None
    for line in sections["projects"]:
        is_bullet = line.startswith(("•", "-", "*", "▪"))
        clean_line = re.sub(r"^[•\-*▪]+\s*", "", line).strip()
        if not is_bullet and (len(clean_line) <= 80 or "|" in clean_line or ":" in clean_line):
            if current_proj:
                projects.append(current_proj)
            if ":" in clean_line and not clean_line.lower().startswith("http"):
                pname, pdesc = clean_line.split(":", 1)
                current_proj = ProjectItem(name=pname.strip(), description=pdesc.strip())
            elif "|" in clean_line:
                p_parts = [p.strip() for p in clean_line.split("|")]
                techs = [t.strip() for t in p_parts[1].split(",")] if len(p_parts) > 1 else []
                current_proj = ProjectItem(name=p_parts[0], technologies=techs)
            else:
                current_proj = ProjectItem(name=clean_line)
        else:
            if current_proj is None:
                current_proj = ProjectItem(name="Project", description=clean_line)
            elif not current_proj.description:
                current_proj.description = clean_line
            else:
                current_proj.highlights.append(clean_line)
    if current_proj:
        projects.append(current_proj)

    # Parse certifications
    certifications: List[CertificationItem] = []
    for line in sections["certifications"]:
        clean_line = re.sub(r"^[•\-*▪]+\s*", "", line).strip()
        parts = [p.strip() for p in re.split(r"\s*[|–—-]\s*", clean_line) if p.strip()]
        if parts:
            certifications.append(
                CertificationItem(
                    name=parts[0],
                    issuer=parts[1] if len(parts) > 1 else "",
                    date=parts[2] if len(parts) > 2 else "",
                )
            )

    # Parse achievements
    achievements = [re.sub(r"^[•\-*▪]+\s*", "", line).strip() for line in sections["achievements"] if line.strip()]

    return ResumeData(
        full_name=full_name,
        professional_headline=headline,
        profile_summary=profile_summary,
        contact=ContactInfo(
            email=email_match.group(0) if email_match else "",
            phone=phone_match.group(0).strip() if phone_match else "",
            location="",
            website=website,
        ),
        skills=soft_or_general_skills,
        technical_skills=technical_skills,
        work_experience=work_experience,
        education=education,
        projects=projects,
        certifications=certifications,
        achievements=achievements,
        social_links=SocialLinks(
            linkedin=linkedin,
            github=github,
            twitter=twitter,
            dribbble=dribbble,
            behance=behance,
            other=other_links,
        ),
    )


async def _call_openai_json(system_prompt: str, user_prompt: str) -> Tuple[Dict[str, Any], int, int]:
    headers = {
        "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": settings.OPENAI_MODEL,
        "temperature": 0.1,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }
    async with httpx.AsyncClient(timeout=45.0) as client:
        resp = await client.post("https://api.openai.com/v1/chat/completions", headers=headers, json=payload)
        resp.raise_for_status()
        body = resp.json()
        content = body["choices"][0]["message"]["content"]
        usage = body.get("usage", {})
        return json.loads(_strip_code_fences(content)), usage.get("prompt_tokens", 0), usage.get("completion_tokens", 0)


async def _call_gemini_json(system_prompt: str, user_prompt: str) -> Tuple[Dict[str, Any], int, int]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
    payload = {
        "systemInstruction": {"parts": [{"text": system_prompt}]},
        "contents": [{"parts": [{"text": user_prompt}]}],
        "generationConfig": {"temperature": 0.1, "responseMimeType": "application/json"},
    }
    async with httpx.AsyncClient(timeout=45.0) as client:
        resp = await client.post(url, json=payload)
        resp.raise_for_status()
        body = resp.json()
        text = body["candidates"][0]["content"]["parts"][0]["text"]
        usage = body.get("usageMetadata", {})
        return (
            json.loads(_strip_code_fences(text)),
            usage.get("promptTokenCount", 0),
            usage.get("candidatesTokenCount", 0),
        )


def _log_ai_usage(
    db: Session,
    user_id: Optional[int],
    provider: str,
    model: str,
    operation: str,
    prompt_tokens: int,
    completion_tokens: int,
    latency_ms: int,
    status: str,
) -> None:
    log = AIUsageLog(
        user_id=user_id,
        provider=provider,
        model=model,
        operation=operation,
        prompt_tokens=prompt_tokens,
        completion_tokens=completion_tokens,
        latency_ms=latency_ms,
        status=status,
    )
    db.add(log)
    db.commit()


async def analyze_resume_with_ai(raw_text: str, db: Session, user_id: Optional[int]) -> ResumeData:
    start = time.perf_counter()
    provider = settings.AI_PROVIDER.lower()
    model_used = "deterministic-parser-v1"
    status_label = "fallback"
    p_tokens = 0
    c_tokens = 0

    try:
        if provider == "openai" and settings.OPENAI_API_KEY:
            model_used = settings.OPENAI_MODEL
            raw_json, p_tokens, c_tokens = await _call_openai_json(
                ANTI_HALLUCINATION_PROMPT,
                f"Extract structured JSON strictly from this resume text:\n\n{raw_text[:24000]}",
            )
            status_label = "success"
            parsed = ResumeData.model_validate(raw_json)
        elif provider == "gemini" and settings.GEMINI_API_KEY:
            model_used = settings.GEMINI_MODEL
            raw_json, p_tokens, c_tokens = await _call_gemini_json(
                ANTI_HALLUCINATION_PROMPT,
                f"Extract structured JSON strictly from this resume text:\n\n{raw_text[:24000]}",
            )
            status_label = "success"
            parsed = ResumeData.model_validate(raw_json)
        else:
            parsed = deterministic_parse_resume(raw_text)
    except Exception:
        status_label = "fallback"
        model_used = "deterministic-parser-v1"
        parsed = deterministic_parse_resume(raw_text)

    latency_ms = int((time.perf_counter() - start) * 1000)
    _log_ai_usage(
        db=db,
        user_id=user_id,
        provider=provider if status_label == "success" else "local_fallback",
        model=model_used,
        operation="resume_analysis",
        prompt_tokens=p_tokens,
        completion_tokens=c_tokens,
        latency_ms=latency_ms,
        status=status_label,
    )
    return parsed


async def enhance_portfolio_copy_with_ai(
    resume_data: ResumeData, db: Session, user_id: Optional[int]
) -> Dict[str, Any]:
    """Generate polished personal website copy strictly grounded in verified resume_data."""
    start = time.perf_counter()
    provider = settings.AI_PROVIDER.lower()
    model_used = "grounded-copywriter-v1"
    status_label = "fallback"
    p_tokens = 0
    c_tokens = 0

    base_copy = _build_grounded_copy(resume_data)

    if (provider == "openai" and settings.OPENAI_API_KEY) or (provider == "gemini" and settings.GEMINI_API_KEY):
        system_prompt = (
            "You are a senior personal brand copywriter. Rewrite the hero tagline, about bio, and contact CTA "
            "for a personal portfolio website based strictly on the provided verified JSON resume. "
            "NEVER add new companies, degrees, metrics, certifications, or technologies not in the JSON. "
            "Return JSON with keys: hero_eyebrow, hero_tagline, hero_cta_primary, about_heading, about_bio, contact_heading, contact_subheading."
        )
        user_prompt = json.dumps(resume_data.model_dump())
        try:
            if provider == "openai":
                model_used = settings.OPENAI_MODEL
                enhanced, p_tokens, c_tokens = await _call_openai_json(system_prompt, user_prompt)
            else:
                model_used = settings.GEMINI_MODEL
                enhanced, p_tokens, c_tokens = await _call_gemini_json(system_prompt, user_prompt)
            status_label = "success"
            for key in (
                "hero_eyebrow",
                "hero_tagline",
                "hero_cta_primary",
                "about_heading",
                "about_bio",
                "contact_heading",
                "contact_subheading",
            ):
                if isinstance(enhanced.get(key), str) and enhanced[key].strip():
                    base_copy[key] = enhanced[key].strip()
        except Exception:
            status_label = "fallback"
            model_used = "grounded-copywriter-v1"

    latency_ms = int((time.perf_counter() - start) * 1000)
    _log_ai_usage(
        db=db,
        user_id=user_id,
        provider=provider if status_label == "success" else "local_fallback",
        model=model_used,
        operation="portfolio_generation",
        prompt_tokens=p_tokens,
        completion_tokens=c_tokens,
        latency_ms=latency_ms,
        status=status_label,
    )
    return base_copy


def _build_grounded_copy(resume: ResumeData) -> Dict[str, Any]:
    name = resume.full_name or "Portfolio Owner"
    headline = resume.professional_headline or "Professional Portfolio"
    summary = resume.profile_summary or (
        f"{name} — {headline}." if resume.professional_headline else f"Welcome to the interactive portfolio of {name}."
    )
    top_skills = (resume.technical_skills or resume.skills)[:4]
    skills_phrase = ", ".join(top_skills)
    tagline = (
        f"{headline} specializing in {skills_phrase}."
        if skills_phrase and headline
        else summary[:180]
    )

    return {
        "hero_eyebrow": "Interactive 3D Portfolio",
        "hero_tagline": tagline,
        "hero_cta_primary": "Explore My Work",
        "about_heading": f"About {name.split()[0] if name else 'Me'}",
        "about_bio": summary,
        "contact_heading": "Let's Build Something Remarkable",
        "contact_subheading": (
            f"Reach out directly at {resume.contact.email}."
            if resume.contact.email
            else "Connect using the channels below to discuss collaborations and opportunities."
        ),
    }
