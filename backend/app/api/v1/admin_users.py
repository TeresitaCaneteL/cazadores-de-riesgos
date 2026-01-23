from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import User
from app.schemas.users import UserOut, UserCreateIn, UserUpdateIn, UserResetPasswordIn
from app.core.security import hash_password
from app.core.admin_guard import require_admin

router = APIRouter(prefix="/admin/users", tags=["admin-users"])

@router.get("", response_model=list[UserOut])
def list_users(request: Request, db: Session = Depends(get_db), _: dict = Depends(require_admin)):
    rows = db.query(User).order_by(User.username.asc()).all()
    return [{"username": r.username, "role": r.role, "is_active": r.is_active} for r in rows]

@router.post("", response_model=UserOut)
def create_user(payload: UserCreateIn, request: Request, db: Session = Depends(get_db), _: dict = Depends(require_admin)):
    if db.get(User, payload.username):
        raise HTTPException(status_code=409, detail="User already exists")

    u = User(
        username=payload.username,
        password_hash=hash_password(payload.password),
        role=payload.role,
        is_active=True,
    )
    db.add(u)
    db.commit()
    return {"username": u.username, "role": u.role, "is_active": u.is_active}

@router.patch("/{username}", response_model=UserOut)
def update_user(username: str, payload: UserUpdateIn, request: Request, db: Session = Depends(get_db), _: dict = Depends(require_admin)):
    u = db.get(User, username)
    if not u:
        raise HTTPException(status_code=404, detail="Not found")

    if payload.role is not None:
        u.role = payload.role
    if payload.is_active is not None:
        u.is_active = payload.is_active

    db.commit()
    db.refresh(u)
    return {"username": u.username, "role": u.role, "is_active": u.is_active}

@router.post("/{username}/reset-password")
def reset_password(username: str, payload: UserResetPasswordIn, request: Request, db: Session = Depends(get_db), _: dict = Depends(require_admin)):
    u = db.get(User, username)
    if not u:
        raise HTTPException(status_code=404, detail="Not found")

    u.password_hash = hash_password(payload.new_password)
    db.commit()
    return {"ok": True}
