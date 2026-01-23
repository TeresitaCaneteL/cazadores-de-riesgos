from sqlalchemy.orm import Session
from app.models import UserScore

def add_score_db(db: Session, username: str, delta: int) -> int:
    row = db.get(UserScore, username)

    if not row:
        row = UserScore(username=username, score=0)
        db.add(row)

    row.score += int(delta)
    db.commit()
    db.refresh(row)

    return int(row.score)

def get_score_db(db: Session, username: str) -> int:
    row = db.get(UserScore, username)
    return int(row.score) if row else 0
