from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models import Influencer, Content, ContentStatus
from app.schemas import PipelineRunRequest, PipelineStatusOut, ContentOut
from app.services.pipeline import run_content_pipeline

router = APIRouter(prefix="/pipeline", tags=["Pipeline"])


@router.post("/{influencer_id}/run", response_model=PipelineStatusOut)
async def trigger_pipeline(
    influencer_id: str,
    body: PipelineRunRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    inf = await db.get(Influencer, influencer_id)
    if not inf:
        raise HTTPException(404, "Influencer not found")

    content = Content(
        influencer_id=influencer_id,
        status=ContentStatus.pending.value,
        platform=body.platform,
        pipeline_log={"steps": []},
    )
    db.add(content)
    await db.commit()
    await db.refresh(content)
    content_id = content.id

    background_tasks.add_task(run_content_pipeline, str(influencer_id), str(content_id))

    return PipelineStatusOut(
        content_id=content_id,
        status="started",
        current_step="pending",
        message="Pipeline started in background",
    )


@router.get("/{content_id}/status", response_model=ContentOut)
async def pipeline_status(content_id: str, db: AsyncSession = Depends(get_db)):
    content = await db.get(Content, content_id)
    if not content:
        raise HTTPException(404, "Content not found")
    return content
