from fastapi import APIRouter, Depends, HTTPException
from pathlib import Path
from fastapi.security import OAuth2PasswordBearer
from app.core.security import decode_token
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db import get_db
from app.models import User, UserScore

router = APIRouter(prefix="/admin", tags=["admin"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

def require_admin(token: str = Depends(oauth2_scheme)):
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Token inválido o expirado")
    if payload.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Solo admin")
    return payload

@router.get("/audit")
def read_audit(_=Depends(require_admin)):
    p = Path("logs") / "audit.jsonl"
    if not p.exists():
        return {"events": []}
    lines = p.read_text(encoding="utf-8").splitlines()
    # devolvemos últimas 50 líneas para no explotar
    return {"events": [l for l in lines[-50:]]}
class AdminUserOut(BaseModel):
    username: str
    role: str
    is_active: bool
    score: int

@router.get("/users", response_model=list[AdminUserOut])
def list_users(
    _=Depends(require_admin),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(
            User.username,
            User.role,
            User.is_active,
            func.coalesce(UserScore.score, 0).label("score"),
        )
        .outerjoin(UserScore, UserScore.username == User.username)
        .order_by(User.username.asc())
        .all()
    )

    return [
        {"username": r.username, "role": r.role, "is_active": r.is_active, "score": r.score}
        for r in rows
    ]
