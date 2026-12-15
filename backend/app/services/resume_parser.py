import io
from fastapi import HTTPException
from pypdf import PdfReader
from docx import Document


def extract_text_from_resume(data: bytes, file_type: str) -> str:
    """Extract readable text from PDF or DOCX bytes without fabricating content."""
    try:
        if file_type == "pdf":
            reader = PdfReader(io.BytesIO(data))
            pages = []
            for page in reader.pages:
                text = page.extract_text() or ""
                if text.strip():
                    pages.append(text.strip())
            extracted = "\n\n".join(pages).strip()
        elif file_type == "docx":
            doc = Document(io.BytesIO(data))
            lines = []
            for para in doc.paragraphs:
                if para.text.strip():
                    lines.append(para.text.strip())
            for table in doc.tables:
                for row in table.rows:
                    row_cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                    if row_cells:
                        lines.append(" | ".join(row_cells))
            extracted = "\n".join(lines).strip()
        else:
            raise HTTPException(status_code=400, detail="Unsupported resume file type.")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=422,
            detail=f"Failed to parse {file_type.upper()} document: {str(exc)}",
        ) from exc

    if not extracted:
        raise HTTPException(
            status_code=422,
            detail="No readable text could be extracted from this file. Please upload a text-based PDF or DOCX.",
        )
    return extracted
