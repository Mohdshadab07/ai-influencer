from fastapi import APIRouter
from app.api.influencers import router as influencers_router
from app.api.content import router as content_router
from app.api.pipeline import router as pipeline_router
from app.api.studio import router as studio_router

api_router = APIRouter(prefix="/api")
api_router.include_router(influencers_router)
api_router.include_router(content_router)
api_router.include_router(pipeline_router)
api_router.include_router(studio_router)
