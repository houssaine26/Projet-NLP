"""API du site. Lancer depuis la racine du repo :
    python -m uvicorn backend.app.main:app --reload
Documentation interactive : http://localhost:8000/docs
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.api import digest, stories

app = FastAPI(title="News Hub API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
                   allow_methods=["GET"], allow_headers=["*"])

app.include_router(stories.router, prefix="/api")
app.include_router(digest.router, prefix="/api")


@app.get("/api/health")
def health():
    return {"status": "ok"}
