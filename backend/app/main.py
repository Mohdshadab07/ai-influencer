import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database import engine, Base
from app.api import api_router
from app.scheduler import start_scheduler, stop_scheduler
from app.config import get_settings

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(levelname)s %(message)s")


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    os.makedirs(settings.media_dir, exist_ok=True)
    os.makedirs(os.path.join(settings.media_dir, "uploads"), exist_ok=True)
    os.makedirs(os.path.join(settings.media_dir, "generated"), exist_ok=True)
    os.makedirs(settings.content_output_dir, exist_ok=True)

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    start_scheduler()
    yield
    stop_scheduler()


app = FastAPI(
    title="AI Influencer Platform",
    version="0.2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)

settings = get_settings()
os.makedirs(settings.media_dir, exist_ok=True)
os.makedirs(settings.content_output_dir, exist_ok=True)
app.mount("/media", StaticFiles(directory=settings.media_dir), name="media")
app.mount("/content_files", StaticFiles(directory=settings.content_output_dir), name="content_files")


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "mock_mode": settings.mock_ai_services,
        "hf_token_configured": bool((settings.hf_token or "").strip()),
        "content_output": settings.content_output_dir,
    }
