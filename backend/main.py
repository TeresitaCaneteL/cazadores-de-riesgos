from fastapi import FastAPI
from app.db import engine, SessionLocal
from app.models import Base
from app.core.seed import seed_users
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        seed_users(db)
    finally:
        db.close()

    yield
app = FastAPI(
    title="Cazadores de Riesgos",
    lifespan=lifespan,
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    redoc_url=None,
)

    # Shutdown (si algún día necesitas cerrar cosas)


@app.get("/health")
def health():
    return {"status": "ok"}
