import bcrypt
import jwt
import time
from collections import defaultdict
from datetime import datetime, timedelta, timezone
import os
from pathlib import Path
from dotenv import load_dotenv
from fastapi import HTTPException, Request

env_path = Path(__file__).resolve().parent.parent.parent / ".env"
load_dotenv(dotenv_path=env_path)
load_dotenv()

_DISALLOWED_SECRETS = {
    "skillgap-super-secure-production-ready-jwt-key-32bytes-min",
    "super-secret-key-just-for-dev",
    "your_secret_key",
}
SECRET_KEY = os.getenv("SECRET_KEY", "").strip()
if not SECRET_KEY or len(SECRET_KEY) < 32 or SECRET_KEY in _DISALLOWED_SECRETS:
    raise RuntimeError(
        "SECRET_KEY environment variable must be set to a unique random value of at least 32 characters."
    )

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days


def verify_password(plain_password: str, hashed_password: str) -> bool:
    if not plain_password or not hashed_password:
        return False
    password_bytes = plain_password.encode("utf-8")
    if len(password_bytes) > 72:
        return False
    try:
        return bcrypt.checkpw(password_bytes, hashed_password.encode("utf-8"))
    except Exception:
        return False


def get_password_hash(password: str) -> str:
    password_bytes = password.encode("utf-8")
    if len(password_bytes) > 72:
        raise ValueError("Password must be at most 72 bytes.")
    hashed_password = bcrypt.hashpw(password_bytes, bcrypt.gensalt())
    return hashed_password.decode("utf-8")


def create_access_token(
    data: dict,
    expires_delta: timedelta = None,
    token_type: str = "access",
) -> str:
    to_encode = data.copy()
    now = datetime.now(timezone.utc)
    if expires_delta:
        expire = now + expires_delta
    else:
        expire = now + timedelta(minutes=15)
    to_encode.update({"exp": expire, "type": token_type})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def create_session_token(session_id: str, expires_hours: int = 24) -> str:
    return create_access_token(
        data={"sub": str(session_id)},
        expires_delta=timedelta(hours=expires_hours),
        token_type="session",
    )


class RateLimiter:
    """In-memory sliding-window rate limiter dependency per (bucket, client_ip)."""

    _requests: dict[tuple[str, str], list[float]] = defaultdict(list)

    def __init__(self, max_requests: int, window_seconds: int, bucket: str):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.bucket = bucket

    def __call__(self, request: Request) -> None:
        forwarded_for = request.headers.get("x-forwarded-for")
        if forwarded_for:
            client_ip = forwarded_for.split(",")[0].strip()
        elif request.client and request.client.host:
            client_ip = request.client.host
        else:
            client_ip = "unknown"

        key = (self.bucket, client_ip)
        now = time.monotonic()
        cutoff = now - self.window_seconds
        timestamps = [t for t in self._requests[key] if t > cutoff]
        if len(timestamps) >= self.max_requests:
            self._requests[key] = timestamps
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please try again later.",
            )
        timestamps.append(now)
        self._requests[key] = timestamps
