from pydantic import BaseModel, Field
from datetime import datetime


# ── Influencer ──────────────────────────────────────────

class InfluencerCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    niche: str = Field(..., min_length=1, max_length=80)
    gender: str = "female"
    origin: str = "indian"
    personality_traits: list[str] = Field(default_factory=list)
    posting_frequency: str = "once_daily"
    bio: str | None = None
    target_platforms: list[str] = Field(default_factory=lambda: ["instagram"])


class InfluencerUpdate(BaseModel):
    name: str | None = None
    niche: str | None = None
    gender: str | None = None
    origin: str | None = None
    personality_traits: list[str] | None = None
    posting_frequency: str | None = None
    bio: str | None = None
    status: str | None = None
    target_platforms: list[str] | None = None


class InfluencerOut(BaseModel):
    id: str
    name: str
    niche: str
    gender: str
    origin: str
    personality_traits: list[str]
    posting_frequency: str
    character_image_url: str | None
    bio: str | None
    status: str
    target_platforms: list[str]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# ── Content ─────────────────────────────────────────────

class ContentOut(BaseModel):
    id: str
    influencer_id: str
    topic: str | None
    caption: str | None
    hashtags: list[str] | None
    description: str | None
    post_image_url: str | None
    thumbnail_url: str | None
    status: str
    platform: str
    pipeline_log: dict | None
    scheduled_at: datetime | None
    published_at: datetime | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class PipelineRunRequest(BaseModel):
    platform: str = "instagram"


class PipelineStatusOut(BaseModel):
    content_id: str
    status: str
    current_step: str | None = None
    message: str = ""
