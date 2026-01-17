from pydantic import BaseModel, Field
from typing import Literal

Role = Literal["admin", "player"]

class LoginIn(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=4, max_length=200)

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"

class MeOut(BaseModel):
    username: str
    role: Role
