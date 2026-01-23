from pydantic import BaseModel, Field
from typing import Literal, Optional

Role = Literal["admin", "player"]

class UserOut(BaseModel):
    username: str
    role: Role
    is_active: bool

class UserCreateIn(BaseModel):
    username: str = Field(..., min_length=3, max_length=30)
    password: str = Field(..., min_length=6, max_length=72)
    role: Role = "player"

class UserUpdateIn(BaseModel):
    role: Optional[Role] = None
    is_active: Optional[bool] = None

class UserResetPasswordIn(BaseModel):
    new_password: str = Field(..., min_length=6, max_length=72)
