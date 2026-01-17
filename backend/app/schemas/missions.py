from pydantic import BaseModel, Field
from typing import Literal, List, Optional
from uuid import UUID

MissionType = Literal["phishing"]

class MissionOption(BaseModel):
    id: str = Field(..., min_length=1, max_length=20)
    text: str = Field(..., min_length=1, max_length=200)

class MissionOut(BaseModel):
    mission_id: UUID
    mission_type: MissionType
    title: str
    prompt: str
    options: List[MissionOption]

class MissionSubmitIn(BaseModel):
    mission_id: UUID
    selected_option_id: str = Field(..., min_length=1, max_length=20)

class MissionSubmitOut(BaseModel):
    mission_id: UUID
    correct: bool
    score_delta: int
    feedback: str

    score_total: Optional[int] = None
