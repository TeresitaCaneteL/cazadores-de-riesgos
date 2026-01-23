from fastapi import APIRouter, Request, HTTPException, Depends
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.auth_optional import get_optional_user
from app.core.score_store import get_score_db
from app.db import get_db

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

router = APIRouter(prefix="/score", tags=["score"])

class ScoreMeResponse(BaseModel):
    username: str
    role: str
    score: int

@router.get("/me", response_model=ScoreMeResponse)
def score_me(
    request: Request,
    _: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    user = get_optional_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")

    return {
        "username": user["username"],
        "role": user["role"],
        "score": get_score_db(db, user["username"]),
    }
