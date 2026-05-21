import logging
import os
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import async_session
from app.models import Influencer, Content, ContentStatus
from app.config import get_settings
from app.services.content_storage import get_content_dir, save_metadata, to_web_url
from app.services.topic_generator import generate_topic
from app.services.image_generator import generate_character_image
from app.services.caption_generator import generate_metadata
from app.services.post_image_generator import generate_post_image

logger = logging.getLogger(__name__)


async def _generate_scene_image(niche: str, topic: str, content_dir: str, hf_token: str, gender: str = "", origin: str = "") -> str | None:
    """Generate a topic-relevant scene image (food, beauty, tech, etc.)."""
    scene_path = os.path.join(content_dir, "scene.png")
    try:
        from app.services.free_tier_media import generate_scene_hf
        await generate_scene_hf(niche, topic, scene_path, hf_token, gender, origin)
        return scene_path
    except Exception as exc:
        logger.warning("Scene image generation failed, post will use portrait only: %s", exc)
        return None


async def run_content_pipeline(influencer_id: str, content_id: str):
    """
    Post-based content pipeline:
      1. Character portrait  — HF Inference (one-time per influencer)
      2. Topic               — Ollama (local)
      3. Caption + metadata  — Ollama (caption, hashtags, title, description)
      4. Scene image         — HF Inference (topic-relevant photo per post)
      5. Post image          — Pillow composite (scene bg + portrait badge + caption)
    """
    steps_log: list[dict] = []
    content_dir = None

    async with async_session() as db:
        try:
            influencer = await db.get(Influencer, influencer_id)
            content = await db.get(Content, content_id)
            if not influencer or not content:
                logger.error("Influencer or content not found: %s / %s", influencer_id, content_id)
                return

            content_dir = get_content_dir(influencer.name, content_id)
            traits = influencer.personality_traits or []
            settings = get_settings()
            logger.info("═══ Post pipeline started for %s → %s", influencer.name, content_dir)

            # ── Step 1: Character portrait (one-time) ────
            personality_str = ", ".join(traits) if traits else "friendly and engaging"
            char_image_path = await generate_character_image(
                influencer.name, influencer.niche, personality_str, settings.media_dir,
                gender=influencer.gender or "female",
                origin=influencer.origin or "indian",
            )
            char_web_url = to_web_url(char_image_path)
            if char_image_path and not influencer.character_image_url:
                influencer.character_image_url = char_web_url
                await db.commit()
            steps_log.append(_step("character_image"))
            logger.info("  ✓ Character portrait: %s", char_image_path)

            # ── Step 2: Topic (Ollama) ───────────────────
            await _update(db, content, ContentStatus.pending, "topic_generation")
            topic = await generate_topic(influencer.niche, traits, content_dir)
            content.topic = topic
            steps_log.append(_step("topic"))
            await db.commit()
            logger.info("  ✓ Topic: %s", topic)

            # ── Step 3: Caption + metadata (Ollama) ──────
            await _update(db, content, ContentStatus.topic_generated, "metadata_generation")
            topic_text = topic.strip('"').strip("'")
            metadata_result = await generate_metadata(
                topic_text, topic, influencer.niche, traits,
                content.platform, content_dir,
            )
            content.caption = metadata_result.get("caption", "")
            content.hashtags = metadata_result.get("hashtags", [])
            content.description = metadata_result.get("description", "")
            steps_log.append(_step("metadata"))
            await db.commit()
            logger.info("  ✓ Caption: %s", (content.caption or "")[:60])

            # ── Step 4: Scene image (HF Inference) ───────
            await _update(db, content, ContentStatus.metadata_generated, "scene_image")
            scene_path = None
            if (settings.hf_token or "").strip() and not settings.mock_ai_services:
                scene_path = await _generate_scene_image(
                    influencer.niche, topic_text, content_dir, settings.hf_token.strip(),
                    gender=influencer.gender or "female",
                    origin=influencer.origin or "indian",
                )
            steps_log.append(_step("scene_image"))
            if scene_path:
                logger.info("  ✓ Scene image: %s", scene_path)
            else:
                logger.info("  ⊘ Scene image skipped (will use gradient fallback)")

            # ── Step 5: Post image (composite) ───────────
            await _update(db, content, ContentStatus.metadata_generated, "post_image")
            post_path = await generate_post_image(
                char_image_path or influencer.character_image_url,
                content_dir,
                scene_path=scene_path,
                topic=topic,
                caption=content.caption or "",
                influencer_name=influencer.name,
                niche=influencer.niche,
                hashtags=content.hashtags or [],
            )
            post_web_url = to_web_url(post_path)
            content.post_image_url = post_web_url
            content.thumbnail_url = post_web_url
            steps_log.append(_step("post_image"))
            await db.commit()
            logger.info("  ✓ Post image: %s", post_path)

            # ── Finalize ─────────────────────────────────
            content.status = ContentStatus.ready.value
            content.pipeline_log = {"steps": steps_log, "content_dir": content_dir}
            await db.commit()

            save_metadata(content_dir, {
                "influencer": {
                    "id": influencer_id,
                    "name": influencer.name,
                    "niche": influencer.niche,
                    "personality_traits": traits,
                },
                "content": {
                    "id": content_id,
                    "topic": topic,
                    "title": metadata_result.get("title", topic),
                    "caption": metadata_result.get("caption", ""),
                    "description": metadata_result.get("description", ""),
                    "hashtags": metadata_result.get("hashtags", []),
                    "platform": content.platform,
                },
                "files": {
                    "topic": "topic.txt",
                    "caption": "caption.txt",
                    "hashtags": "hashtags.txt",
                    "title": "title.txt",
                    "description": "description.txt",
                    "scene_image": "scene.png" if scene_path else None,
                    "post_image": "post_image.png",
                    "character_portrait": char_image_path,
                },
                "pipeline": {
                    "mode": "post",
                    "status": "ready",
                    "steps_completed": [s["step"] for s in steps_log],
                    "completed_at": _now(),
                },
            })

            logger.info("═══ Post pipeline complete → %s", content_dir)

        except Exception as exc:
            logger.exception("Pipeline failed for content %s: %s", content_id, exc)
            async with async_session() as err_db:
                c = await err_db.get(Content, content_id)
                if c:
                    c.status = ContentStatus.failed.value
                    c.pipeline_log = {
                        "steps": steps_log,
                        "error": str(exc),
                        "content_dir": content_dir,
                    }
                    await err_db.commit()


async def _update(db: AsyncSession, content: Content, status: ContentStatus, step: str):
    content.status = status.value
    log = content.pipeline_log or {"steps": []}
    log["current_step"] = step
    content.pipeline_log = log
    await db.commit()
    await db.refresh(content)


def _step(name: str) -> dict:
    return {"step": name, "status": "done", "ts": _now()}


def _now() -> str:
    return datetime.utcnow().isoformat()
