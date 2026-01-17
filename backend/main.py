from fastapi import FastAPI

app = FastAPI(title="Cazadores de Riesgos")

@app.get("/health")
def health():
    return {"status": "ok"}
