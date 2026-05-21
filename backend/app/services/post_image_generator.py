"""Generate realistic Instagram-style posts: AI scene image + portrait badge + caption overlay."""

from __future__ import annotations

import asyncio
import logging
import os
import textwrap
from typing import Any

from PIL import Image, ImageDraw, ImageFilter, ImageFont

from app.config import get_settings
from app.services.content_storage import get_file_path

logger = logging.getLogger(__name__)

POST_W, POST_H = 1080, 1080


def _load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in (
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


def _make_circle_mask(size: int) -> Image.Image:
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, size, size], fill=255)
    return mask


def _draw_text_with_shadow(
    draw: ImageDraw.ImageDraw,
    xy: tuple[int, int],
    text: str,
    font: Any,
    fill: tuple = (255, 255, 255),
    shadow_color: tuple = (0, 0, 0, 180),
    offset: int = 2,
):
    x, y = xy
    draw.text((x + offset, y + offset), text, fill=shadow_color, font=font)
    draw.text((x, y), text, fill=fill, font=font)


def _text_width(draw: ImageDraw.ImageDraw, text: str, font: Any) -> int:
    try:
        return int(draw.textlength(text, font=font))
    except (AttributeError, TypeError):
        return len(text) * 14


def create_post_image(
    portrait_path: str,
    output_path: str,
    *,
    scene_path: str | None = None,
    topic: str = "",
    caption: str = "",
    influencer_name: str = "",
    niche: str = "lifestyle",
    hashtags: list[str] | None = None,
) -> str:
    """Compose a realistic 1080x1080 Instagram post with scene background."""

    card = Image.new("RGB", (POST_W, POST_H), (20, 20, 30))

    if scene_path and os.path.isfile(scene_path):
        try:
            scene = Image.open(scene_path).convert("RGB")
            scene_w, scene_h = scene.size
            scale = max(POST_W / scene_w, POST_H / scene_h)
            new_w, new_h = int(scene_w * scale), int(scene_h * scale)
            scene = scene.resize((new_w, new_h), Image.LANCZOS)
            left = (new_w - POST_W) // 2
            top = (new_h - POST_H) // 2
            scene = scene.crop((left, top, left + POST_W, top + POST_H))
            card.paste(scene)
        except Exception as exc:
            logger.warning("Could not load scene image: %s", exc)

    draw = ImageDraw.Draw(card)

    # Bottom gradient overlay for text readability
    overlay = Image.new("RGBA", (POST_W, POST_H), (0, 0, 0, 0))
    overlay_draw = ImageDraw.Draw(overlay)
    gradient_start = int(POST_H * 0.45)
    for y in range(gradient_start, POST_H):
        t = (y - gradient_start) / (POST_H - gradient_start)
        alpha = int(200 * t * t)
        overlay_draw.line([(0, y), (POST_W, y)], fill=(0, 0, 0, alpha))
    card = Image.alpha_composite(card.convert("RGBA"), overlay).convert("RGB")
    draw = ImageDraw.Draw(card)

    # Portrait badge (top-left corner, Instagram-style)
    badge_size = 90
    badge_margin = 24
    ring_width = 3
    try:
        portrait = Image.open(portrait_path).convert("RGBA")
        portrait = portrait.resize((badge_size, badge_size), Image.LANCZOS)
        mask = _make_circle_mask(badge_size)

        ring_total = badge_size + ring_width * 2
        ring_img = Image.new("RGBA", (ring_total, ring_total), (0, 0, 0, 0))
        ring_draw = ImageDraw.Draw(ring_img)
        ring_draw.ellipse([0, 0, ring_total, ring_total], fill=(255, 255, 255, 220))
        ring_draw.ellipse(
            [ring_width, ring_width, ring_total - ring_width, ring_total - ring_width],
            fill=(0, 0, 0, 0),
        )
        ring_mask = Image.new("L", (ring_total, ring_total), 0)
        ImageDraw.Draw(ring_mask).ellipse([0, 0, ring_total, ring_total], fill=255)

        card.paste(
            Image.new("RGB", (ring_total, ring_total), (255, 255, 255)),
            (badge_margin, badge_margin),
            ring_mask,
        )
        card.paste(
            portrait,
            (badge_margin + ring_width, badge_margin + ring_width),
            mask,
        )

        name_font = _load_font(24)
        name_x = badge_margin + ring_total + 12
        name_y = badge_margin + ring_total // 2 - 18
        _draw_text_with_shadow(draw, (name_x, name_y), influencer_name, name_font)

        niche_font = _load_font(16)
        niche_label = f"{niche.title()} Creator"
        _draw_text_with_shadow(
            draw, (name_x, name_y + 28), niche_label, niche_font,
            fill=(200, 210, 255),
        )
    except Exception as exc:
        logger.warning("Could not composite portrait badge: %s", exc)

    # Topic title
    topic_font = _load_font(38)
    caption_font = _load_font(24)
    hashtag_font = _load_font(18)

    y_cursor = POST_H - 30
    bottom_elements: list[tuple[str, Any, tuple]] = []

    if hashtags:
        tag_text = " ".join(hashtags[:5])
        tag_lines = textwrap.wrap(tag_text, width=55)
        for line in reversed(tag_lines[:2]):
            y_cursor -= 24
            bottom_elements.insert(0, (line, hashtag_font, (140, 180, 255)))

    if caption:
        y_cursor -= 10
        cap_lines = textwrap.wrap(caption, width=48)
        for line in reversed(cap_lines[:3]):
            y_cursor -= 30
            bottom_elements.insert(0, (line, caption_font, (230, 235, 245)))

    if topic:
        y_cursor -= 16
        clean = topic.strip('"').strip("'")
        topic_lines = textwrap.wrap(clean, width=32)
        for line in reversed(topic_lines[:2]):
            y_cursor -= 46
            bottom_elements.insert(0, (line, topic_font, (255, 255, 255)))

    y = y_cursor
    for text, font, color in bottom_elements:
        tw = _text_width(draw, text, font)
        x = max(24, (POST_W - tw) // 2)
        _draw_text_with_shadow(draw, (x, y), text, font, fill=color)
        line_h = 46 if font == topic_font else 30 if font == caption_font else 24
        y += line_h

    card.save(output_path, format="PNG", optimize=True, quality=95)
    logger.info("Post image saved → %s", output_path)
    return output_path


async def generate_post_image(
    portrait_path: str,
    content_dir: str,
    *,
    scene_path: str | None = None,
    topic: str = "",
    caption: str = "",
    influencer_name: str = "",
    niche: str = "lifestyle",
    hashtags: list[str] | None = None,
) -> str:
    output_path = get_file_path(content_dir, "post_image.png")
    await asyncio.to_thread(
        create_post_image,
        portrait_path,
        output_path,
        scene_path=scene_path,
        topic=topic,
        caption=caption,
        influencer_name=influencer_name,
        niche=niche,
        hashtags=hashtags,
    )
    return output_path
