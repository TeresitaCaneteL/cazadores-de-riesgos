from fastapi import APIRouter, Request, Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.schemas.missions import MissionOut, MissionSubmitIn, MissionSubmitOut
from app.services.missions import get_next_mission, submit_mission
from app.core.audit import write_audit
from app.core.auth_optional import get_optional_user
from app.core.score_store import add_score_db
from app.db import get_db

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

router = APIRouter(prefix="/missions", tags=["missions"])

@router.get("/next", response_model=MissionOut)
def next_mission():
    return get_next_mission()

@router.post("/submit", response_model=MissionSubmitOut)
def submit(
    payload: MissionSubmitIn,
    request: Request,
    _: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    result = submit_mission(payload.mission_id, payload.selected_option_id)

    user = get_optional_user(request)

    score_total = None
    if user and user.get("username"):
        score_total = add_score_db(db, user["username"], result.score_delta)

    # 👇 esto permite que salga en la respuesta
    result.score_total = score_total

    write_audit({
        "event": "mission_submit",
        "path": str(request.url.path),
        "client_ip": request.client.host if request.client else None,
        "user_agent": request.headers.get("user-agent"),
        "username": user["username"] if user else None,
        "role": user["role"] if user else None,
        "mission_id": str(payload.mission_id),
        "selected_option_id": payload.selected_option_id,
        "correct": result.correct,
        "score_delta": result.score_delta,
        "score_total": score_total,
    })

    return result
