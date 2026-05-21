"""Studio API — PhotoShoot, Lip Sync, VFX, Face Swap endpoints."""

import os
import uuid
import logging
import asyncio
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from app.config import get_settings

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/studio", tags=["Studio"])

STUDIO_OUTPUT = None

def _output_dir() -> str:
    global STUDIO_OUTPUT
    if STUDIO_OUTPUT is None:
        settings = get_settings()
        STUDIO_OUTPUT = os.path.join(settings.content_output_dir, "studio")
    os.makedirs(STUDIO_OUTPUT, exist_ok=True)
    return STUDIO_OUTPUT


def _save_upload(upload: UploadFile, subdir: str) -> str:
    out_dir = os.path.join(_output_dir(), subdir)
    os.makedirs(out_dir, exist_ok=True)
    ext = os.path.splitext(upload.filename or "img.png")[1] or ".png"
    path = os.path.join(out_dir, f"{uuid.uuid4().hex[:12]}{ext}")
    with open(path, "wb") as f:
        f.write(upload.file.read())
    return path


def _to_url(abs_path: str) -> str:
    settings = get_settings()
    if abs_path.startswith(settings.content_output_dir):
        rel = abs_path[len(settings.content_output_dir):].lstrip(os.sep)
        return f"/content_files/{rel}"
    return abs_path


# ── PhotoShoot ────────────────────────────────────────

@router.post("/photoshoot")
async def photoshoot(
    prompt: str = Form(""),
    style: str = Form("portrait"),
    gender: str = Form("Female"),
    origin: str = Form("Indian"),
):
    settings = get_settings()
    if not (settings.hf_token or "").strip():
        raise HTTPException(503, "HF_TOKEN not configured")

    from app.services.image_generator import ORIGIN_FEATURES, NICHE_ATTIRE

    origin_desc = ORIGIN_FEATURES.get(origin.lower().strip(), origin)
    gender_word = "woman" if gender.lower() == "female" else "man"

    style_map = {
        "portrait": "professional studio portrait, soft key light, clean background",
        "fashion": "high-end fashion editorial, dramatic lighting, urban setting",
        "cinematic": "cinematic movie still, anamorphic lens, dramatic color grading",
        "casual": "natural candid lifestyle photo, warm tones",
        "corporate": "professional corporate headshot, clean office background",
        "artistic": "fine art portrait, creative lighting, painterly quality",
    }
    style_desc = style_map.get(style, style_map["portrait"])

    full_prompt = (
        f"Photorealistic DSLR photograph of a real {origin_desc} {gender_word}, young adult. "
        f"{prompt}. {style_desc}. "
        "85mm lens, shallow depth of field, natural skin texture, sharp focus on eyes, "
        "masterpiece, not cartoon, not illustration, not CGI."
    )

    out_path = os.path.join(_output_dir(), "photoshoot", f"{uuid.uuid4().hex[:12]}.png")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    try:
        from app.services.free_tier_media import generate_portrait_sync
        generate_portrait_sync(full_prompt, out_path, settings.hf_token.strip())
        return {"image_url": _to_url(out_path), "prompt": full_prompt}
    except Exception as e:
        logger.error("PhotoShoot generation failed: %s", e)
        raise HTTPException(500, f"Generation failed: {e}")


# ── Lip Sync ──────────────────────────────────────────

LIPSYNC_SPACES = [
    {
        "name": "pragnakalp/Wav2lip-ZeroGPU",
        "api_name": "/run_infrence",
        "extra_args": [],
    },
    {
        "name": "guardiancc/gradio-lipsync-wav2lip",
        "api_name": "/generate",
        "extra_args": ["wav2lip_gan"],
    },
]


def _run_tts_sync(text: str, out_path: str) -> None:
    """Blocking TTS helper — runs edge-tts synchronously in a new event loop."""
    import edge_tts
    loop = asyncio.new_event_loop()
    try:
        communicate = edge_tts.Communicate(text, "en-US-JennyNeural")
        loop.run_until_complete(communicate.save(out_path))
    finally:
        loop.close()


def _run_lipsync_gradio(portrait_path: str, audio_path: str, hf_token: str) -> str | None:
    """Try Gradio wav2lip spaces until one succeeds. Returns local video path or None."""
    from gradio_client import Client, handle_file

    for space_cfg in LIPSYNC_SPACES:
        space = space_cfg["name"]
        try:
            logger.info("Trying lip sync space: %s", space)
            kwargs = {}
            if hf_token:
                kwargs["token"] = hf_token
            client = Client(space, **kwargs)

            args = [
                handle_file(portrait_path),
                handle_file(audio_path),
                *space_cfg["extra_args"],
            ]

            result = client.predict(*args, api_name=space_cfg["api_name"])

            video_path = None
            if isinstance(result, dict):
                video_path = result.get("video")
            elif isinstance(result, (list, tuple)):
                video_path = result[0] if result else None
            else:
                video_path = str(result)

            if video_path and os.path.isfile(str(video_path)) and os.path.getsize(str(video_path)) > 1000:
                logger.info("Lip sync succeeded with %s → %s (%d bytes)",
                            space, video_path, os.path.getsize(str(video_path)))
                return str(video_path)
            else:
                logger.warning("Lip sync space %s returned invalid output: %s", space, result)
        except Exception as e:
            logger.warning("Lip sync space %s failed: %s", space, e)

    return None


@router.post("/lipsync")
async def lipsync(
    portrait: UploadFile = File(None),
    audio: UploadFile = File(None),
    text: str = Form(""),
):
    settings = get_settings()

    if not portrait:
        raise HTTPException(400, "Portrait image is required")

    portrait_path = _save_upload(portrait, "lipsync/inputs")

    # Step 1: Get or generate audio
    audio_path = None
    if audio:
        audio_path = _save_upload(audio, "lipsync/inputs")
    elif text.strip():
        try:
            audio_path = os.path.join(_output_dir(), "lipsync", "inputs", f"{uuid.uuid4().hex[:12]}.mp3")
            os.makedirs(os.path.dirname(audio_path), exist_ok=True)
            await asyncio.to_thread(_run_tts_sync, text.strip(), audio_path)
            logger.info("TTS audio saved → %s", audio_path)
        except ImportError:
            raise HTTPException(503, "edge-tts not installed. Run: pip install edge-tts")
        except Exception as e:
            logger.error("TTS failed: %s", e)
            raise HTTPException(500, f"Text-to-speech failed: {e}")
    else:
        raise HTTPException(400, "Either audio file or text is required")

    if not audio_path or not os.path.isfile(audio_path):
        raise HTTPException(500, "Audio generation failed — no file produced")

    # Step 2: Run lip sync via Gradio space
    try:
        hf_token = (settings.hf_token or "").strip()
        video_path = await asyncio.to_thread(_run_lipsync_gradio, portrait_path, audio_path, hf_token)

        if video_path:
            import shutil
            final_path = os.path.join(_output_dir(), "lipsync", f"{uuid.uuid4().hex[:12]}.mp4")
            os.makedirs(os.path.dirname(final_path), exist_ok=True)
            shutil.copy2(video_path, final_path)
            return {"video_url": _to_url(final_path)}

        raise HTTPException(500, "All lip sync services are currently unavailable. Please try again later.")
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Lip sync pipeline error: %s", e)
        raise HTTPException(500, f"Lip sync failed: {e}")


# ── VFX (still + cinematic video templates) ───────────

@router.get("/vfx-templates")
async def vfx_templates_list():
    from app.services.vfx_templates import list_vfx_templates

    return {"templates": list_vfx_templates()}


def _intensity_to_strength(intensity: int) -> float:
    i = max(10, min(100, intensity))
    return 0.42 + (i - 10) / 90.0 * 0.32


@router.post("/vfx-video")
async def vfx_video(
    image: UploadFile = File(None),
    template_id: str = Form("dinosaur_chase"),
    intensity: int = Form(70),
    custom_prompt: str = Form(""),
    duration_sec: float = Form(6.0),
):
    """One uploaded photo + template → vertical MP4 (img2img keyframe + ffmpeg motion)."""
    settings = get_settings()
    if not image:
        raise HTTPException(400, "Image is required")
    if not (settings.hf_token or "").strip():
        raise HTTPException(503, "HF_TOKEN not configured")

    from app.services.vfx_templates import VFX_VIDEO_TEMPLATES
    from app.services.free_tier_media import generate_image_to_image_sync
    from app.services.vfx_video_compose import compose_vertical_mp4, ffmpeg_available

    tmpl = VFX_VIDEO_TEMPLATES.get(template_id.strip())
    if not tmpl:
        raise HTTPException(400, f"Unknown template_id: {template_id}")

    if not ffmpeg_available():
        raise HTTPException(
            503,
            "ffmpeg is not available on this server. Install ffmpeg to enable VFX video export.",
        )

    image_path = _save_upload(image, "vfx/inputs")
    strength = _intensity_to_strength(intensity)
    prompt = tmpl.build_prompt(intensity, custom_prompt)

    keyframe_path = os.path.join(_output_dir(), "vfx", f"key_{uuid.uuid4().hex[:12]}.png")
    os.makedirs(os.path.dirname(keyframe_path), exist_ok=True)
    final_path = os.path.join(_output_dir(), "vfx", f"{uuid.uuid4().hex[:12]}.mp4")
    os.makedirs(os.path.dirname(final_path), exist_ok=True)

    dur = max(3.0, min(12.0, float(duration_sec)))

    try:
        await asyncio.to_thread(
            generate_image_to_image_sync,
            image_path,
            prompt,
            keyframe_path,
            settings.hf_token.strip(),
            strength,
        )
        await asyncio.to_thread(compose_vertical_mp4, keyframe_path, final_path, dur, 30)
        return {
            "video_url": _to_url(final_path),
            "template_id": tmpl.id,
            "keyframe_url": _to_url(keyframe_path),
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error("VFX video failed: %s", e)
        raise HTTPException(500, f"VFX video failed: {e}")


@router.post("/vfx")
async def vfx(
    image: UploadFile = File(None),
    effect: str = Form("explosion"),
    intensity: int = Form(70),
    custom_prompt: str = Form(""),
):
    settings = get_settings()
    if not image:
        raise HTTPException(400, "Image is required")
    if not (settings.hf_token or "").strip():
        raise HTTPException(503, "HF_TOKEN not configured")

    image_path = _save_upload(image, "vfx/inputs")

    vfx_prompts = {
        "explosion": "massive cinematic explosion with fire and debris behind the person",
        "lightning": "dramatic lightning bolts and electrical energy surrounding the person",
        "fire": "intense realistic flames and fire engulfing the background",
        "portal": "glowing sci-fi dimensional portal behind the person, energy swirl",
        "smoke": "thick atmospheric smoke and fog with dramatic volumetric lighting",
        "neon": "cyberpunk neon glow effect, neon signs, futuristic city lights",
        "rain": "heavy dramatic rain, wet surfaces, volumetric light through raindrops",
        "energy": "superhero energy blast emanating from hands, glowing power aura",
        "particles": "magical floating particles, sparkles, enchanted atmosphere",
        "zombie": "post-apocalyptic ruined city, destroyed buildings, eerie atmosphere",
        "space": "deep space background with nebula, stars, and planets",
        "underwater": "deep ocean scene with light rays, bubbles, and marine life",
    }

    effect_desc = vfx_prompts.get(effect, vfx_prompts["explosion"])
    if custom_prompt:
        effect_desc = f"{effect_desc}, {custom_prompt}"

    full_prompt = (
        f"Photorealistic image, same person from the original photo, {effect_desc}. "
        f"Hollywood VFX quality, cinematic lighting, dramatic atmosphere, "
        f"effect intensity: {intensity}%. Masterpiece, ultra detailed, 8K."
    )

    out_path = os.path.join(_output_dir(), "vfx", f"{uuid.uuid4().hex[:12]}.png")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    try:
        from app.services.free_tier_media import generate_image_to_image_sync

        strength = _intensity_to_strength(intensity)
        await asyncio.to_thread(
            generate_image_to_image_sync,
            image_path,
            full_prompt,
            out_path,
            settings.hf_token.strip(),
            strength,
        )
        return {"image_url": _to_url(out_path), "effect": effect}
    except Exception as e:
        logger.error("VFX generation failed: %s", e)
        raise HTTPException(500, f"VFX generation failed: {e}")


# ── Face Swap ─────────────────────────────────────────

@router.post("/faceswap")
async def faceswap(
    source: UploadFile = File(None),
    target: UploadFile = File(None),
):
    settings = get_settings()
    if not source or not target:
        raise HTTPException(400, "Both source and target images are required")
    if not (settings.hf_token or "").strip():
        raise HTTPException(503, "HF_TOKEN not configured")

    source_path = _save_upload(source, "faceswap/inputs")
    target_path = _save_upload(target, "faceswap/inputs")

    try:
        from gradio_client import Client, handle_file
        kwargs = {}
        hf_token = (settings.hf_token or "").strip()
        if hf_token:
            kwargs["token"] = hf_token
        client = Client("tuan2308/face-swap", **kwargs)
        result = client.predict(
            handle_file(source_path),
            handle_file(target_path),
        )
        if isinstance(result, (list, tuple)):
            result = result[0]
        result_path = str(result)
        import shutil
        final_path = os.path.join(_output_dir(), "faceswap", f"{uuid.uuid4().hex[:12]}.png")
        os.makedirs(os.path.dirname(final_path), exist_ok=True)
        shutil.copy2(result_path, final_path)
        return {"image_url": _to_url(final_path)}
    except ImportError:
        pass
    except Exception as e:
        logger.warning("Gradio face swap failed: %s", e)

    try:
        from PIL import Image
        src = Image.open(source_path).convert("RGB")
        tgt = Image.open(target_path).convert("RGB")

        src_resized = src.resize((tgt.width // 3, tgt.height // 3))
        x = (tgt.width - src_resized.width) // 2
        y = (tgt.height - src_resized.height) // 3
        tgt.paste(src_resized, (x, y))

        final_path = os.path.join(_output_dir(), "faceswap", f"{uuid.uuid4().hex[:12]}.png")
        os.makedirs(os.path.dirname(final_path), exist_ok=True)
        tgt.save(final_path, format="PNG")
        return {
            "image_url": _to_url(final_path),
            "message": "Basic overlay applied. For real face swap, install gradio_client.",
        }
    except Exception as e:
        raise HTTPException(500, f"Face swap failed: {e}")
