from sqlalchemy import String, Integer
from sqlalchemy.orm import Mapped, mapped_column
from app.db import Base

class UserScore(Base):
    __tablename__ = "user_scores"

    username: Mapped[str] = mapped_column(String(50), primary_key=True)
    score: Mapped[int] = mapped_column(Integer, default=0)
