"""Photorealistic portraits via free tier (HF Inference) or cartoon fallback."""

import os
import logging

from app.config import get_settings

logger = logging.getLogger(__name__)

NICHE_STYLES = {
    "tech": "modern minimalist office with monitors and LED lighting",
    "food": "bright professional kitchen, warm tones",
    "travel": "scenic outdoor background, golden hour lighting",
    "fitness": "clean gym setting, motivational atmosphere",
    "fashion": "stylish studio with soft fashion lighting",
    "beauty": "professional beauty studio with ring light and vanity mirror",
    "lifestyle": "cozy well-decorated living room, warm light",
    "dance": "dance studio with mirror wall",
    "gaming": "dark gaming room with RGB ambient lighting",
    "education": "clean academic setting with bookshelves in background",
    "finance": "modern professional office with city skyline view",
    "music": "music studio with instruments and warm moody lighting",
}

NICHE_ATTIRE = {
    "food": "wearing a stylish chef apron over casual clothes",
    "beauty": "full professional makeup look, trendy stylish outfit",
    "fashion": "wearing a high-fashion designer outfit with accessories",
    "fitness": "wearing fitted athletic workout wear",
    "travel": "wearing casual travel-ready outfit",
    "tech": "wearing smart casual attire",
    "dance": "wearing dance performance attire",
    "gaming": "wearing casual streetwear with headset around neck",
    "education": "wearing smart professional casual attire",
    "finance": "wearing sharp business professional attire",
    "music": "wearing artistic creative outfit",
    "lifestyle": "wearing a trendy casual stylish outfit",
}

def _should_regenerate_avatar(path: str) -> bool:
    """Replace broken files, tiny placeholders, or old Pillow 1080x1920 cartoons."""
    if not os.path.isfile(path):
        return True
    sz = os.path.getsize(path)
    if sz < 4000:
        return True
    try:
        from PIL import Image
        with Image.open(path) as im:
            w, h = im.size
            if w == 1080 and h == 1920:
                return True
            if w == 512 and h == 512 and sz < 35000:
                return True
    except Exception:
        return True
    return False


ORIGIN_FEATURES = {
    "indian": "Indian, South Asian features, brown skin tone",
    "american": "American, Caucasian features",
    "african american": "African American, dark skin tone",
    "east asian": "East Asian features, Korean/Japanese/Chinese appearance",
    "southeast asian": "Southeast Asian features, Filipino/Thai/Vietnamese appearance",
    "middle eastern": "Middle Eastern features, olive skin tone",
    "latin american": "Latin American, Hispanic features",
    "european": "European, Caucasian features",
    "african": "African features, dark skin tone",
    "mixed": "mixed ethnicity, ambiguous features",
}


def _photoreal_prompt(influencer_name: str, niche: str, personality: str, gender: str = "female", origin: str = "indian") -> str:
    niche_key = niche.lower().strip()
    scene = NICHE_STYLES.get(niche_key, "professional studio")
    attire = NICHE_ATTIRE.get(niche_key, "wearing stylish casual outfit")
    gender_word = "woman" if gender.lower().strip() == "female" else "man"
    origin_desc = ORIGIN_FEATURES.get(origin.lower().strip(), origin)
    return (
        f"Photorealistic DSLR portrait photograph of one real {origin_desc} {gender_word}, young adult, "
        f"{niche} social media influencer, {attire}. "
        f"Front-facing head and shoulders, looking directly into camera lens, slight natural confident smile. "
        f"Natural skin texture and pores, realistic eyes, soft professional studio lighting, 85mm lens, shallow depth of field. "
        f"Background: {scene}, softly blurred bokeh. "
        f"Authentic Instagram influencer portrait, not cartoon, not illustration, not CGI, not anime. "
        f"Personality: {personality}."
    )


async def generate_character_image(
    influencer_name: str,
    niche: str,
    personality: str,
    media_dir: str,
    gender: str = "female",
    origin: str = "indian",
) -> str:
    """Generate a photorealistic character headshot via HF Inference (free tier)."""
    settings = get_settings()
    safe_name = influencer_name.lower().replace(" ", "_")
    output_path = os.path.join(media_dir, f"{safe_name}_character.png")

    if os.path.exists(output_path) and not _should_regenerate_avatar(output_path):
        logger.info("Character image already exists → %s", output_path)
        return output_path

    if os.path.exists(output_path):
        try:
            os.remove(output_path)
        except OSError:
            pass

    os.makedirs(media_dir, exist_ok=True)

    if settings.mock_ai_services:
        logger.info("Mock mode: illustrated placeholder character")
        _create_raster_avatar(output_path, influencer_name, niche)
        return output_path

    prompt = _photoreal_prompt(influencer_name, niche, personality, gender, origin)

    if not (settings.hf_token or "").strip():
        raise RuntimeError(
            "HF_TOKEN is required for portrait generation. "
            "Get a free token at https://huggingface.co/settings/tokens"
        )

    try:
        from app.services.free_tier_media import generate_portrait_hf

        logger.info("Generating portrait via Hugging Face Inference...")
        await generate_portrait_hf(prompt, output_path, settings.hf_token.strip())
        logger.info("Character image saved (HF) → %s", output_path)
        return output_path
    except Exception as exc:
        logger.warning("HF portrait failed (%s)", exc)
        if settings.allow_cartoon_avatar:
            logger.warning("Using illustrated placeholder")
            _create_raster_avatar(output_path, influencer_name, niche)
            return output_path
        raise RuntimeError(
            "Portrait generation failed. Check HF_TOKEN and model access, "
            f"or set ALLOW_CARTOON_AVATAR=true. Error: {exc}"
        ) from exc


def _create_raster_avatar(path: str, name: str, niche: str):
    """Illustrated fallback when allow_cartoon_avatar=True."""
    try:
        from PIL import Image, ImageDraw, ImageFont

        w, h = 1080, 1080
        img = Image.new("RGB", (w, h))
        draw = ImageDraw.Draw(img)

        niche_key = niche.lower().strip()
        if "food" in niche_key:
            top, bottom = (45, 30, 60), (20, 15, 35)
        elif "fitness" in niche_key:
            top, bottom = (30, 40, 55), (15, 20, 30)
        else:
            top, bottom = (25, 35, 55), (15, 18, 35)

        for y in range(h):
            t = y / (h - 1)
            r = int(top[0] + (bottom[0] - top[0]) * t)
            g = int(top[1] + (bottom[1] - top[1]) * t)
            b = int(top[2] + (bottom[2] - top[2]) * t)
            draw.line([(0, y), (w, y)], fill=(r, g, b))

        cx, cy = w // 2, int(h * 0.35)
        face_r = min(w, h) // 5
        skin = (235, 210, 195)
        draw.ellipse([cx - face_r, cy - face_r, cx + face_r, cy + face_r], fill=skin, outline=(200, 170, 155), width=4)

        eye_y = cy - face_r // 5
        eye_dx = face_r // 3
        for ex in (cx - eye_dx, cx + eye_dx):
            draw.ellipse([ex - 18, eye_y - 12, ex + 18, eye_y + 12], fill=(40, 40, 45))
            draw.ellipse([ex - 6, eye_y - 5, ex + 2, eye_y + 3], fill=(255, 255, 255))

        mouth_y = cy + face_r // 3
        draw.arc([cx - face_r // 2, mouth_y - 25, cx + face_r // 2, mouth_y + 25], start=200, end=340, fill=(180, 100, 100), width=5)

        label = name[:18]
        try:
            font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 48)
            sub = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 32)
        except OSError:
            font = ImageFont.load_default()
            sub = font

        try:
            tw = int(draw.textlength(label, font=font))
        except (AttributeError, TypeError):
            tw = len(label) * 28
        draw.text((max(40, (w - tw) // 2), h - 180), label, fill=(255, 255, 255), font=font)
        tag = f"{niche.title()} creator"
        try:
            tw2 = int(draw.textlength(tag, font=sub))
        except (AttributeError, TypeError):
            tw2 = len(tag) * 18
        draw.text((max(40, (w - tw2) // 2), h - 120), tag, fill=(220, 230, 255), font=sub)

        img.save(path, format="PNG", optimize=True)
    except Exception as exc:
        logger.warning("Raster avatar failed (%s), minimal fallback", exc)
        _create_minimal_png(path, name)


def _create_minimal_png(path: str, name: str):
    try:
        from PIL import Image, ImageDraw
        img = Image.new("RGB", (1080, 1080), color=(40, 45, 70))
        draw = ImageDraw.Draw(img)
        cx, cy = 540, 400
        r = 200
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(230, 200, 185), outline=(255, 255, 255), width=6)
        draw.text((400, 800), name[:20], fill=(255, 255, 255))
        img.save(path, format="PNG")
    except Exception:
        with open(path, "wb") as f:
            f.write(b"\x89PNG\r\n\x1a\n")
