from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models import Content
from app.schemas import ContentOut

router = APIRouter(prefix="/content", tags=["Content"])


@router.get("/", response_model=list[ContentOut])
async def list_content(
    influencer_id: str | None = Query(None),
    status: str | None = Query(None),
    limit: int = Query(20, le=100),
    offset: int = Query(0),
    db: AsyncSession = Depends(get_db),
):
    query = select(Content).order_by(Content.created_at.desc())
    if influencer_id:
        query = query.where(Content.influencer_id == influencer_id)
    if status:
        query = query.where(Content.status == status)
    query = query.limit(limit).offset(offset)
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/{content_id}", response_model=ContentOut)
async def get_content(content_id: str, db: AsyncSession = Depends(get_db)):
    content = await db.get(Content, content_id)
    if not content:
        raise HTTPException(404, "Content not found")
    return content


@router.delete("/{content_id}", status_code=204)
async def delete_content(content_id: str, db: AsyncSession = Depends(get_db)):
    content = await db.get(Content, content_id)
    if not content:
        raise HTTPException(404, "Content not found")
    await db.delete(content)
