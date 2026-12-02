from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from app.db.connection import get_db
from app.db.models import Session as DBSession, User
from app.services import parser_service
from app.models.schemas import UploadResponse
from app.core.dependencies import get_current_user
from app.core.security import create_session_token, RateLimiter

router = APIRouter()


async def _read_bounded_upload(upload_file: UploadFile) -> bytes:
    content = await upload_file.read(parser_service.MAX_UPLOAD_BYTES + 1)
    if len(content) > parser_service.MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail="File exceeds 5MB maximum size.",
        )
    return content


@router.post(
    "/upload",
    response_model=UploadResponse,
    dependencies=[Depends(RateLimiter(max_requests=20, window_seconds=900, bucket="upload"))],
)
async def upload_files(
    resume: UploadFile = File(...),
    job_title: str = Form(...),
    job_description: Optional[UploadFile] = File(None),
    jd_text: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cleaned_title = job_title.strip()
    if not cleaned_title or len(cleaned_title) > 150:
        raise HTTPException(
            status_code=400,
            detail="Job title must be between 1 and 150 characters.",
        )

    resume_content = await _read_bounded_upload(resume)
    try:
        resume_parsed_text = parser_service.extract_text(resume_content, resume.filename or "")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    if not resume_parsed_text:
        raise HTTPException(status_code=400, detail="Could not extract text from Resume.")

    jd_parsed_text = ""
    if job_description and job_description.filename:
        jd_content = await _read_bounded_upload(job_description)
        try:
            jd_parsed_text = parser_service.extract_text(jd_content, job_description.filename)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc))
    elif jd_text:
        cleaned_jd = jd_text.replace("\x00", "").strip()
        if len(cleaned_jd) > parser_service.MAX_EXTRACTED_CHARS:
            raise HTTPException(
                status_code=400,
                detail="Job description text exceeds maximum length.",
            )
        jd_parsed_text = cleaned_jd

    if not jd_parsed_text:
        raise HTTPException(
            status_code=400,
            detail="Could not extract text from Job Description. Please provide a file or text.",
        )

    new_session = DBSession(
        resume_text=resume_parsed_text,
        jd_text=jd_parsed_text,
        job_title=cleaned_title,
        user_id=current_user.id if current_user else None,
    )
    db.add(new_session)
    db.commit()
    db.refresh(new_session)

    session_token = create_session_token(str(new_session.id))

    return UploadResponse(
        session_id=new_session.id,
        session_token=session_token,
        resume_text_preview=resume_parsed_text[:200],
        jd_text_preview=jd_parsed_text[:200],
        status="parsed",
    )
