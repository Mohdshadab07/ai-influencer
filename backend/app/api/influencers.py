import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models import Influencer
from app.schemas import InfluencerCreate, InfluencerUpdate, InfluencerOut
from app.config import get_settings

router = APIRouter(prefix="/influencers", tags=["Influencers"])


@router.get("/", response_model=list[InfluencerOut])
async def list_influencers(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Influencer).order_by(Influencer.created_at.desc()))
    return result.scalars().all()


@router.get("/{influencer_id}", response_model=InfluencerOut)
async def get_influencer(influencer_id: str, db: AsyncSession = Depends(get_db)):
    inf = await db.get(Influencer, influencer_id)
    if not inf:
        raise HTTPException(404, "Influencer not found")
    return inf


@router.post("/", response_model=InfluencerOut, status_code=201)
async def create_influencer(data: InfluencerCreate, db: AsyncSession = Depends(get_db)):
    inf = Influencer(**data.model_dump())
    db.add(inf)
    await db.flush()
    await db.refresh(inf)
    return inf


@router.patch("/{influencer_id}", response_model=InfluencerOut)
async def update_influencer(
    influencer_id: str,
    data: InfluencerUpdate,
    db: AsyncSession = Depends(get_db),
):
    inf = await db.get(Influencer, influencer_id)
    if not inf:
        raise HTTPException(404, "Influencer not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(inf, field, value)
    await db.flush()
    await db.refresh(inf)
    return inf


@router.delete("/{influencer_id}", status_code=204)
async def delete_influencer(influencer_id: str, db: AsyncSession = Depends(get_db)):
    inf = await db.get(Influencer, influencer_id)
    if not inf:
        raise HTTPException(404, "Influencer not found")
    await db.delete(inf)


@router.post("/{influencer_id}/avatar", response_model=InfluencerOut)
async def upload_avatar(
    influencer_id: str,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    inf = await db.get(Influencer, influencer_id)
    if not inf:
        raise HTTPException(404, "Influencer not found")

    settings = get_settings()
    upload_dir = os.path.join(settings.media_dir, "uploads", influencer_id)
    os.makedirs(upload_dir, exist_ok=True)

    ext = os.path.splitext(file.filename or "img.png")[1]
    filename = f"avatar{ext}"
    filepath = os.path.join(upload_dir, filename)

    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)

    inf.character_image_url = f"/media/uploads/{influencer_id}/{filename}"
    await db.flush()
    await db.refresh(inf)
    return inf
