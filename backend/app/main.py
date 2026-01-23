from fastapi import FastAPI

from app.api.v1.health import router as health_router
from app.api.v1.missions import router as missions_router
from app.api.v1.auth import router as auth_router
from app.api.v1.admin import router as admin_router
from app.api.v1.score import router as score_router
from app.api.v1.admin_users import router as admin_users_router

from app.db import engine, SessionLocal
from app.models import Base
from app.core.seed import seed_users

app = FastAPI(
    title="Cazadores de Riesgos",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    redoc_url=None,
)


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_users(db)
    finally:
        db.close()

app.include_router(health_router, prefix="/api/v1")
app.include_router(missions_router, prefix="/api/v1")
app.include_router(auth_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1")
app.include_router(score_router, prefix="/api/v1")
app.include_router(admin_users_router, prefix="/api/v1")
