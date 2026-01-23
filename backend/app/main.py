from fastapi import FastAPI

from app.api.v1.health import router as health_router
from app.api.v1.missions import router as missions_router
from app.api.v1.auth import router as auth_router
from app.api.v1.admin import router as admin_router
from app.api.v1.score import router as score_router

# ✅ DB: crear tablas al inicio
from app.db import engine
from app.models import Base

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Cazadores de Riesgos")

app.include_router(health_router, prefix="/api/v1")
app.include_router(missions_router, prefix="/api/v1")
app.include_router(auth_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1")
app.include_router(score_router, prefix="/api/v1")
