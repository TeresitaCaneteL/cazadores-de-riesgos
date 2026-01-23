from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any

from jose import jwt, JWTError
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.db import SessionLocal
from app.models import User

# ⚠️ Para la defensa: pon esto como variable de entorno después.
SECRET_KEY = "CHANGE_ME_SUPER_SECRET"
ALGORITHM = "HS256"
ACCESS_TOKEN_MINUTES = 30

pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


# ✅ NUEVO: helpers estándar
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


# ✅ NUEVO: auth contra DB (SQLite)
def authenticate(username: str, password: str) -> Optional[Dict[str, Any]]:
    db: Session = SessionLocal()
    try:
        u = db.get(User, username)
        if not u:
            return None
        if not u.is_active:
            return None
        if not verify_password(password, u.password_hash):
            return None

        return {"username": u.username, "role": u.role}
    finally:
        db.close()


def create_access_token(sub: str, role: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": sub,
        "role": role,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(minutes=ACCESS_TOKEN_MINUTES)).timestamp()),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str) -> Optional[Dict[str, Any]]:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        return None
