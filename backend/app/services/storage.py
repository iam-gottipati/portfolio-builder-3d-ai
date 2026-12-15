import os
import uuid
from pathlib import Path
from typing import Tuple

from fastapi import HTTPException, UploadFile, status

from app.core.config import get_settings

settings = get_settings()

ALLOWED_RESUME_EXTENSIONS = {".pdf", ".docx"}
ALLOWED_RESUME_MIMES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/octet-stream",  # some browsers send octet-stream for docx
}

ALLOWED_IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}
ALLOWED_IMAGE_MIMES = {"image/png", "image/jpeg", "image/webp"}


def _ensure_dir(path: Path) -> Path:
    path.mkdir(parents=True, exist_ok=True)
    return path


def validate_resume_bytes(filename: str, content_type: str, data: bytes) -> str:
    ext = Path(filename or "").suffix.lower()
    if ext not in ALLOWED_RESUME_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Only PDF and DOCX files are supported.",
        )
    if len(data) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )
    if len(data) > settings.max_resume_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed size of {settings.MAX_RESUME_SIZE_MB} MB.",
        )

    # Magic-byte validation to prevent disguised executables
    if ext == ".pdf":
        if not data.startswith(b"%PDF"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File content does not match a valid PDF document.",
            )
        return "pdf"

    if ext == ".docx":
        if not data.startswith(b"PK\x03\x04"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File content does not match a valid DOCX archive.",
            )
        return "docx"

    raise HTTPException(status_code=400, detail="Unsupported file format.")


async def save_resume_file(user_id: int, file: UploadFile) -> Tuple[str, str, str, int, bytes]:
    data = await file.read()
    file_type = validate_resume_bytes(file.filename or "", file.content_type or "", data)

    user_dir = _ensure_dir(Path(settings.UPLOAD_DIR).resolve() / "resumes" / str(user_id))
    stored_filename = f"{uuid.uuid4().hex}.{file_type}"
    target_path = (user_dir / stored_filename).resolve()

    if not str(target_path).startswith(str(user_dir)):
        raise HTTPException(status_code=400, detail="Invalid storage path.")

    with open(target_path, "wb") as f:
        f.write(data)

    safe_original = Path(file.filename or f"resume.{file_type}").name
    return safe_original, stored_filename, str(target_path), len(data), data


async def save_avatar_image(user_id: int, file: UploadFile) -> str:
    data = await file.read()
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS or (file.content_type or "").lower() not in ALLOWED_IMAGE_MIMES:
        raise HTTPException(status_code=400, detail="Only PNG, JPG, and WEBP images are allowed.")
    if len(data) == 0 or len(data) > settings.max_image_size_bytes:
        raise HTTPException(
            status_code=400,
            detail=f"Image size must be between 1 byte and {settings.MAX_IMAGE_SIZE_MB} MB.",
        )

    # Basic image magic bytes verification
    is_valid_magic = (
        data.startswith(b"\x89PNG\r\n\x1a\n")
        or data.startswith(b"\xff\xd8\xff")
        or (data.startswith(b"RIFF") and data[8:12] == b"WEBP")
    )
    if not is_valid_magic:
        raise HTTPException(status_code=400, detail="Invalid image file signature.")

    avatar_dir = _ensure_dir(Path(settings.UPLOAD_DIR).resolve() / "avatars" / str(user_id))
    stored_filename = f"{uuid.uuid4().hex}{ext}"
    target_path = (avatar_dir / stored_filename).resolve()

    with open(target_path, "wb") as f:
        f.write(data)

    return f"/api/public/avatars/{user_id}/{stored_filename}"


def delete_stored_file(file_path: str) -> None:
    if not file_path:
        return
    try:
        resolved = Path(file_path).resolve()
        upload_root = Path(settings.UPLOAD_DIR).resolve()
        if str(resolved).startswith(str(upload_root)) and resolved.is_file():
            os.remove(resolved)
    except OSError:
        pass
