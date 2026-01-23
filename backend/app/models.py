from sqlalchemy import Column, String, Integer, Boolean
from app.db import Base

class UserScore(Base):
    __tablename__ = "user_scores"

    username = Column(String(150), primary_key=True, index=True)
    score = Column(Integer, nullable=False, default=0)


class User(Base):
    __tablename__ = "users"

    username = Column(String(150), primary_key=True, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="player")  # admin / player
    is_active = Column(Boolean, nullable=False, default=True)

