import logging
import asyncio
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from sqlalchemy import select
from app.database import async_session
from app.models import Influencer, Content, ContentStatus, InfluencerStatus, PostingFrequency
from app.services.pipeline import run_content_pipeline

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


async def scheduled_pipeline_run():
    """Check for active influencers and trigger their content pipelines."""
    logger.info("Scheduler: checking for active influencers")
    async with async_session() as db:
        result = await db.execute(
            select(Influencer).where(Influencer.status == InfluencerStatus.active.value)
        )
        influencers = result.scalars().all()

        for inf in influencers:
            content = Content(
                influencer_id=inf.id,
                status=ContentStatus.pending.value,
                platform=(inf.target_platforms or ["instagram"])[0],
                pipeline_log={"steps": [], "triggered_by": "scheduler"},
            )
            db.add(content)
            await db.flush()
            await db.refresh(content)

            logger.info("Scheduler: triggering pipeline for %s (content %s)", inf.name, content.id)
            asyncio.create_task(run_content_pipeline(str(inf.id), str(content.id)))

        await db.commit()


def start_scheduler():
    scheduler.add_job(
        scheduled_pipeline_run,
        CronTrigger(hour="9", minute="0"),
        id="daily_content_pipeline",
        replace_existing=True,
        name="Daily content generation for all active influencers",
    )
    scheduler.start()
    logger.info("Scheduler started — daily pipeline at 09:00 UTC")


def stop_scheduler():
    if scheduler.running:
        scheduler.shutdown(wait=False)
