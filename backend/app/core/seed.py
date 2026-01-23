from sqlalchemy.orm import Session
from app.models import User
from app.core.security import hash_password

def seed_users(db: Session) -> None:
    # admin
    if not db.get(User, "admin"):
        db.add(User(
            username="admin",
            role="admin",
            password_hash=hash_password("admin123"),
            is_active=True
        ))

    # player
    if not db.get(User, "player"):
        db.add(User(
            username="player",
            role="player",
            password_hash=hash_password("player123"),
            is_active=True
        ))

    db.commit()

