from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, field_validator
from sqlalchemy.orm import Session as dbSession
from app.db.connection import get_db
from app.db.models import User
from app.core.security import (
    get_password_hash,
    verify_password,
    create_access_token,
    ACCESS_TOKEN_EXPIRE_MINUTES,
    RateLimiter,
)
from app.core.dependencies import get_current_user
from datetime import timedelta
import re

router = APIRouter()

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _validate_email(value: str) -> str:
    cleaned = value.strip().lower()
    if not cleaned or len(cleaned) > 255 or not EMAIL_REGEX.match(cleaned):
        raise ValueError("Invalid email address format.")
    return cleaned


class UserCreate(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        return _validate_email(v)

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long.")
        if len(v.encode("utf-8")) > 72:
            raise ValueError("Password must be at most 72 bytes.")
        return v


class UserLogin(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        return _validate_email(v)


@router.post(
    "/signup",
    dependencies=[Depends(RateLimiter(max_requests=10, window_seconds=900, bucket="signup"))],
)
def signup(user: UserCreate, db: dbSession = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_pwd = get_password_hash(user.password)
    new_user = User(email=user.email, hashed_password=hashed_pwd)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {"message": "User created successfully", "user_id": new_user.id, "email": new_user.email}


@router.post(
    "/login",
    dependencies=[Depends(RateLimiter(max_requests=15, window_seconds=900, bucket="login"))],
)
def login(user: UserLogin, db: dbSession = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if not db_user or not verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": db_user.email, "id": db_user.id},
        expires_delta=access_token_expires,
        token_type="access",
    )

    return {"message": "Login successful", "user_id": db_user.id, "email": db_user.email, "token": access_token}


@router.get("/me")
def get_profile(current_user: User = Depends(get_current_user)):
    return {"id": current_user.id, "email": current_user.email, "created_at": current_user.created_at}


@router.get("/my-roadmaps")
def get_user_roadmaps(current_user: User = Depends(get_current_user), db: dbSession = Depends(get_db)):
    from app.db.models import Session as AppSession

    user_sessions = db.query(AppSession).filter(AppSession.user_id == current_user.id).order_by(AppSession.created_at.desc()).all()

    result = []
    for s in user_sessions:
        result.append({
            "session_id": str(s.id),
            "job_title": s.job_title,
            "created_at": s.created_at
        })
    return result
