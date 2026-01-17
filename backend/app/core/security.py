from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any

from jose import jwt, JWTError
from passlib.context import CryptContext

# ⚠️ Para la defensa: pon esto como variable de entorno después.
SECRET_KEY = "CHANGE_ME_SUPER_SECRET"
ALGORITHM = "HS256"
ACCESS_TOKEN_MINUTES = 30

pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


# Usuarios en memoria (MVP). Luego va a MariaDB.
# password = "admin123" / "player123"
USERS = {
    "admin": {"username": "admin", "role": "admin", "password_hash": None},
    "player": {"username": "player", "role": "player", "password_hash": None},
}

def ensure_password_hashes():
    # se ejecuta una vez para rellenar hashes
    if USERS["admin"]["password_hash"] is None:
        USERS["admin"]["password_hash"] = pwd_context.hash("admin123")
    if USERS["player"]["password_hash"] is None:
        USERS["player"]["password_hash"] = pwd_context.hash("player123")

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def authenticate(username: str, password: str) -> Optional[Dict[str, Any]]:
    ensure_password_hashes()
    user = USERS.get(username)
    if not user:
        return None
    if not verify_password(password, user["password_hash"]):
        return None
    return {"username": user["username"], "role": user["role"]}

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
