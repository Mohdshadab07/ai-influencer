import uuid
from datetime import datetime
from sqlalchemy import String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base
import enum


class InfluencerStatus(str, enum.Enum):
    active = "active"
    paused = "paused"
    archived = "archived"


class ContentStatus(str, enum.Enum):
    pending = "pending"
    topic_generated = "topic_generated"
    metadata_generated = "metadata_generated"
    ready = "ready"
    publishing = "publishing"
    published = "published"
    failed = "failed"


class Platform(str, enum.Enum):
    instagram = "instagram"
    tiktok = "tiktok"
    youtube = "youtube"


class PostingFrequency(str, enum.Enum):
    once_daily = "once_daily"
    twice_daily = "twice_daily"
    thrice_weekly = "thrice_weekly"
    weekly = "weekly"


def _new_uuid() -> str:
    return str(uuid.uuid4())


class Influencer(Base):
    __tablename__ = "influencers"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_new_uuid)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    niche: Mapped[str] = mapped_column(String(80), nullable=False)
    gender: Mapped[str] = mapped_column(String(20), default="female")
    origin: Mapped[str] = mapped_column(String(40), default="indian")
    personality_traits: Mapped[list | None] = mapped_column(JSON, default=list)
    posting_frequency: Mapped[str] = mapped_column(String(30), default=PostingFrequency.once_daily.value)
    character_image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(20), default=InfluencerStatus.active.value)
    target_platforms: Mapped[list | None] = mapped_column(JSON, default=lambda: ["instagram"])
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    contents: Mapped[list["Content"]] = relationship(back_populates="influencer", cascade="all, delete-orphan")


class Content(Base):
    __tablename__ = "contents"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_new_uuid)
    influencer_id: Mapped[str] = mapped_column(String(36), ForeignKey("influencers.id"), nullable=False)
    topic: Mapped[str | None] = mapped_column(String(300), nullable=True)
    caption: Mapped[str | None] = mapped_column(Text, nullable=True)
    hashtags: Mapped[list | None] = mapped_column(JSON, nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    post_image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    thumbnail_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    status: Mapped[str] = mapped_column(String(30), default=ContentStatus.pending.value)
    platform: Mapped[str] = mapped_column(String(20), default=Platform.instagram.value)
    pipeline_log: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    scheduled_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    published_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    influencer: Mapped["Influencer"] = relationship(back_populates="contents")
