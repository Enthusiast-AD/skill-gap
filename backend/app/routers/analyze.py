from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from typing import Optional
import asyncio
from app.db.connection import get_db
from app.db.models import Session as DBSession, ResumeSkill, JDSkill, User
from app.models.schemas import AnalyzeRequest, AnalyzeResponse
from app.services import gemini_service
from app.core.dependencies import get_current_user_optional, verify_session_access
from app.core.security import RateLimiter
import json

router = APIRouter()


@router.post(
    "/analyze",
    response_model=AnalyzeResponse,
    dependencies=[Depends(RateLimiter(max_requests=20, window_seconds=900, bucket="analyze"))],
)
async def analyze_skills(
    request: AnalyzeRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
    x_session_token: Optional[str] = Header(None, alias="X-Session-Token"),
):
    session = db.query(DBSession).filter(DBSession.id == request.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    verify_session_access(session, current_user, x_session_token)

    # 1. Extract Skills (check DB cache first)
    existing_resume_skills = db.query(ResumeSkill).filter(ResumeSkill.session_id == session.id).all()
    existing_jd_skills = db.query(JDSkill).filter(JDSkill.session_id == session.id).all()

    if not existing_resume_skills and not existing_jd_skills:
        extracted_resume, extracted_jd = await asyncio.gather(
            gemini_service.extract_resume_skills(session.resume_text or ""),
            gemini_service.extract_jd_skills(session.jd_text or "")
        )
        
        resume_db_skills = [
            ResumeSkill(
                session_id=session.id,
                skill_name=skill.get("skill_name", "unknown"),
                proficiency_level=skill.get("proficiency_level", "beginner"),
                years_experience=float(skill.get("years_experience", 0))
            ) for skill in extracted_resume
        ]
        
        jd_db_skills = [
            JDSkill(
                session_id=session.id,
                skill_name=skill.get("skill_name", "unknown"),
                required_level=skill.get("required_level", "beginner"),
                is_mandatory=bool(skill.get("is_mandatory", True))
            ) for skill in extracted_jd
        ]
        
        db.add_all(resume_db_skills + jd_db_skills)
        db.commit()
        existing_resume_skills = db.query(ResumeSkill).filter(ResumeSkill.session_id == session.id).all()
        existing_jd_skills = db.query(JDSkill).filter(JDSkill.session_id == session.id).all()
    else:
        if not existing_resume_skills:
            extracted_resume = await gemini_service.extract_resume_skills(session.resume_text or "")
            resume_db_skills = [
                ResumeSkill(
                    session_id=session.id,
                    skill_name=skill.get("skill_name", "unknown"),
                    proficiency_level=skill.get("proficiency_level", "beginner"),
                    years_experience=float(skill.get("years_experience", 0))
                ) for skill in extracted_resume
            ]
            db.add_all(resume_db_skills)
            db.commit() 
            existing_resume_skills = db.query(ResumeSkill).filter(ResumeSkill.session_id == session.id).all()

        if not existing_jd_skills:
            extracted_jd = await gemini_service.extract_jd_skills(session.jd_text or "")
            jd_db_skills = [
                JDSkill(
                    session_id=session.id,
                    skill_name=skill.get("skill_name", "unknown"),
                    required_level=skill.get("required_level", "beginner"),
                    is_mandatory=bool(skill.get("is_mandatory", True))
                ) for skill in extracted_jd
            ]
            db.add_all(jd_db_skills)
            db.commit()
            existing_jd_skills = db.query(JDSkill).filter(JDSkill.session_id == session.id).all()

    # Format for Analysis
    resume_skills_list = [
        {"skill_name": s.skill_name, "proficiency_level": s.proficiency_level, "years_experience": s.years_experience}
        for s in existing_resume_skills
    ]
    jd_skills_list = [
        {"skill_name": s.skill_name, "required_level": s.required_level, "is_mandatory": s.is_mandatory}
        for s in existing_jd_skills
    ]

    # 2. Analyze Gaps
    analysis_result = None
    if session.analysis_result:
        try:
            analysis_result = json.loads(session.analysis_result)
        except Exception:
            analysis_result = None

    if not analysis_result:
        analysis_result = await gemini_service.analyze_gaps(resume_skills_list, jd_skills_list, session.job_title or "Target Role")
        session.analysis_result = json.dumps(analysis_result)
        db.add(session)
        db.commit()

    return AnalyzeResponse(
        session_id=str(session.id),
        resume_skills=[
            {"skill": s.skill_name, "level": s.proficiency_level, "years": s.years_experience} 
            for s in existing_resume_skills
        ],
        required_skills=[
            {"skill": s.skill_name, "required_level": s.required_level, "mandatory": s.is_mandatory} 
            for s in existing_jd_skills
        ],
        skill_gaps=analysis_result.get("skill_gaps", []),
        reasoning_trace=analysis_result.get("reasoning_trace", "")
    )
