from typing import List
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.resume import Resume
from app.models.user import User
from app.schemas.resume import ResumeResponse, ResumeUpdateParsedRequest
from app.services.ai_service import analyze_resume_with_ai
from app.services.resume_parser import extract_text_from_resume
from app.services.storage import delete_stored_file, save_resume_file

router = APIRouter(prefix="/api/resumes", tags=["Resumes"])


def _get_owned_resume(db: Session, resume_id: int, user_id: int) -> Resume:
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == user_id).first()
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found.")
    return resume


@router.post("/upload", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
async def upload_and_analyze_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    original_name, stored_name, file_path, file_size, raw_bytes = await save_resume_file(current_user.id, file)
    file_type = stored_name.rsplit(".", 1)[-1]

    try:
        raw_text = extract_text_from_resume(raw_bytes, file_type)
    except HTTPException:
        delete_stored_file(file_path)
        raise

    parsed_data = await analyze_resume_with_ai(raw_text, db=db, user_id=current_user.id)

    resume = Resume(
        user_id=current_user.id,
        original_filename=original_name,
        stored_filename=stored_name,
        file_path=file_path,
        file_type=file_type,
        file_size=file_size,
        raw_text=raw_text,
        parsed_data=parsed_data.model_dump(),
        analysis_status="analyzed",
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume


@router.get("", response_model=List[ResumeResponse])
def list_my_resumes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.created_at.desc())
        .all()
    )


@router.get("/{resume_id}", response_model=ResumeResponse)
def get_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _get_owned_resume(db, resume_id, current_user.id)


@router.get("/{resume_id}/download")
def download_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = _get_owned_resume(db, resume_id, current_user.id)
    media_type = (
        "application/pdf"
        if resume.file_type == "pdf"
        else "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )
    return FileResponse(
        path=resume.file_path,
        filename=resume.original_filename,
        media_type=media_type,
    )


@router.put("/{resume_id}/parsed", response_model=ResumeResponse)
def update_parsed_resume_data(
    resume_id: int,
    payload: ResumeUpdateParsedRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = _get_owned_resume(db, resume_id, current_user.id)
    resume.parsed_data = payload.parsed_data.model_dump()
    db.commit()
    db.refresh(resume)
    return resume


@router.put("/{resume_id}/replace", response_model=ResumeResponse)
async def replace_resume(
    resume_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = _get_owned_resume(db, resume_id, current_user.id)
    old_path = resume.file_path

    original_name, stored_name, file_path, file_size, raw_bytes = await save_resume_file(current_user.id, file)
    file_type = stored_name.rsplit(".", 1)[-1]
    try:
        raw_text = extract_text_from_resume(raw_bytes, file_type)
    except HTTPException:
        delete_stored_file(file_path)
        raise

    parsed_data = await analyze_resume_with_ai(raw_text, db=db, user_id=current_user.id)

    resume.original_filename = original_name
    resume.stored_filename = stored_name
    resume.file_path = file_path
    resume.file_type = file_type
    resume.file_size = file_size
    resume.raw_text = raw_text
    resume.parsed_data = parsed_data.model_dump()
    resume.analysis_status = "analyzed"

    db.commit()
    db.refresh(resume)
    delete_stored_file(old_path)
    return resume


@router.delete("/{resume_id}", status_code=status.HTTP_200_OK)
def delete_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = _get_owned_resume(db, resume_id, current_user.id)
    file_path = resume.file_path
    db.delete(resume)
    db.commit()
    delete_stored_file(file_path)
    return {"message": "Resume deleted successfully."}
