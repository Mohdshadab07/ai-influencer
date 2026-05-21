"""Zero-billing image generation via Hugging Face Inference (free account token)."""

from __future__ import annotations

import asyncio
import logging
from typing import Any

logger = logging.getLogger(__name__)

HF_PORTRAIT_MODELS = [
    "black-forest-labs/FLUX.1-schnell",
    "stabilityai/sdxl-turbo",
    "runwayml/stable-diffusion-v1-5",
]

HF_NEGATIVE_PROMPT = (
    "cartoon, anime, illustration, 3d render, cgi, deformed face, extra limbs, "
    "blurry, lowres, watermark, text, logo, duplicate face, harsh shadows"
)

SCENE_NEGATIVE_PROMPT = (
    "cartoon, anime, illustration, 3d render, cgi, blurry, lowres, "
    "watermark, text, logo, ugly, deformed, duplicate, collage"
)

NICHE_SCENE_TEMPLATES = {
    "food": (
        "Photorealistic food photography, {topic}, {person} actively cooking in a beautiful kitchen, "
        "hands rolling dough or plating food, appetizing dish close-up, warm golden lighting, "
        "shallow depth of field, wooden cutting board, fresh ingredients, Instagram food blogger"
    ),
    "beauty": (
        "Photorealistic beauty tutorial scene, {person} applying makeup at a vanity mirror, {topic}, "
        "makeup brushes and products elegantly arranged, ring light reflection, soft glowing skin, "
        "close-up beauty photography, professional lighting, Instagram beauty influencer"
    ),
    "fashion": (
        "Photorealistic fashion editorial, {person} posing confidently in a stylish outfit, {topic}, "
        "urban street backdrop, dynamic fashion pose, natural light, designer accessories, "
        "magazine-quality street style photography, Instagram fashion influencer"
    ),
    "fitness": (
        "Photorealistic fitness photography, {person} performing a workout exercise, {topic}, "
        "gym environment with equipment, athletic wear, dynamic action pose, motivational energy, "
        "dramatic lighting, professional fitness photography, Instagram fitness influencer"
    ),
    "travel": (
        "Photorealistic travel photography, {person} at a breathtaking scenic destination, {topic}, "
        "stunning landscape or landmark behind them, golden hour lighting, adventure vibes, "
        "wide travel shot, professional photography, Instagram travel influencer"
    ),
    "tech": (
        "Photorealistic tech content scene, {person} reviewing gadgets at a modern desk setup, {topic}, "
        "multiple monitors and latest devices, LED ambient RGB lighting, clean minimalist workspace, "
        "focused expression, professional tech photography, Instagram tech influencer"
    ),
    "dance": (
        "Photorealistic dance photography, {person} executing a dynamic dance move in a studio, {topic}, "
        "mirror wall reflection, dramatic spotlight, athletic grace, mid-motion freeze, "
        "professional dance photography, Instagram dance influencer"
    ),
    "lifestyle": (
        "Photorealistic lifestyle photography, {person} in a curated aesthetic moment, {topic}, "
        "cozy well-decorated interior, warm natural window light, relaxed confident pose, "
        "Instagram lifestyle aesthetic, professional photography"
    ),
    "gaming": (
        "Photorealistic gaming content scene, {person} at a premium RGB gaming setup, {topic}, "
        "mechanical keyboard, high-end gaming monitor, headset on, focused or reacting expression, "
        "dark room with colorful LED lighting, professional gaming photography"
    ),
    "education": (
        "Photorealistic education content scene, {person} teaching or explaining concepts, {topic}, "
        "clean desk with books, laptop, and notes, bright well-lit academic setting, "
        "engaged confident expression, professional educational photography"
    ),
    "finance": (
        "Photorealistic finance content scene, {person} in a professional office environment, {topic}, "
        "laptop showing financial charts and graphs, modern corporate backdrop, "
        "confident business attire, sharp professional photography, Instagram finance influencer"
    ),
    "music": (
        "Photorealistic music content scene, {person} performing or recording music, {topic}, "
        "studio microphone, musical instruments in background, moody atmospheric studio lighting, "
        "artistic expression, professional music photography, Instagram music influencer"
    ),
}


def _scene_prompt(niche: str, topic: str, gender: str = "", origin: str = "") -> str:
    """Build a photorealistic scene prompt based on niche, topic, and influencer identity."""
    niche_key = niche.lower().strip()
    template = NICHE_SCENE_TEMPLATES.get(niche_key, NICHE_SCENE_TEMPLATES["lifestyle"])
    clean_topic = topic.strip('"').strip("'")

    # Build a specific person descriptor from gender + origin
    parts: list[str] = []
    if origin:
        parts.append(origin.strip())
    if gender:
        parts.append("woman" if gender.lower() == "female" else "man")
    person_desc = " ".join(parts) if parts else "person"

    return template.format(topic=clean_topic, person=person_desc)


def hf_portrait_prompt(base: str) -> str:
    """Extra cues diffusion models respond well to (on top of the main photoreal prompt)."""
    return (
        f"{base} masterpiece, sharp focus on eyes, natural skin pores, "
        "professional color grading, soft key light, clean composition."
    )


def _text_to_image_attempts(client: Any, prompt: str, model: str) -> Any:
    """Try a few parameter sets per model; HF routers differ on supported kwargs."""
    lm = model.lower()
    if "flux" in lm:
        variants: list[dict[str, Any]] = [
            {"width": 768, "height": 768},
            {"width": 512, "height": 512},
            {},
        ]
    elif "sdxl" in lm or "turbo" in lm:
        variants = [
            {
                "width": 1024,
                "height": 1024,
                "negative_prompt": HF_NEGATIVE_PROMPT,
                "guidance_scale": 0.0,
            },
            {
                "width": 768,
                "height": 768,
                "negative_prompt": HF_NEGATIVE_PROMPT,
                "guidance_scale": 0.0,
            },
            {
                "width": 512,
                "height": 512,
                "negative_prompt": HF_NEGATIVE_PROMPT,
                "guidance_scale": 0.0,
            },
        ]
    else:
        variants = [
            {
                "width": 512,
                "height": 512,
                "negative_prompt": HF_NEGATIVE_PROMPT,
                "guidance_scale": 7.5,
            },
            {"width": 512, "height": 512, "negative_prompt": HF_NEGATIVE_PROMPT},
            {"width": 512, "height": 512},
            {},
        ]

    last: Exception | None = None
    for extra in variants:
        try:
            return client.text_to_image(prompt, model=model, **extra)
        except TypeError:
            continue
        except Exception as e:
            last = e
            logger.debug("HF %s kwargs %s: %s", model, extra, e)
            continue
    if last:
        raise last
    raise RuntimeError(f"No compatible kwargs for model {model}")


def generate_portrait_sync(prompt: str, out_path: str, hf_token: str) -> None:
    from huggingface_hub import InferenceClient

    client = InferenceClient(token=hf_token)
    full_prompt = hf_portrait_prompt(prompt)
    last: Exception | None = None
    for model in HF_PORTRAIT_MODELS:
        try:
            logger.info("HF Inference image model=%s", model)
            img = _text_to_image_attempts(client, full_prompt, model)
            img.save(out_path, format="PNG")
            return
        except Exception as e:
            last = e
            logger.warning("HF model %s failed: %s", model, e)
    raise RuntimeError(
        "Free-tier portrait generation failed on all HF models. "
        "Create a free token at https://huggingface.co/settings/tokens and set HF_TOKEN. "
        f"Last error: {last}"
    ) from last


async def generate_portrait_hf(prompt: str, out_path: str, hf_token: str) -> None:
    await asyncio.to_thread(generate_portrait_sync, prompt, out_path, hf_token)


def generate_scene_sync(niche: str, topic: str, out_path: str, hf_token: str, gender: str = "", origin: str = "") -> None:
    """Generate a topic-relevant scene image (food prep, makeup, tech desk, etc.)."""
    from huggingface_hub import InferenceClient

    client = InferenceClient(token=hf_token)
    prompt = _scene_prompt(niche, topic, gender, origin)
    full_prompt = (
        f"{prompt}, masterpiece, photorealistic, high resolution DSLR, "
        "professional photography, sharp focus, beautiful composition, "
        "real human, not cartoon, not illustration, not CGI."
    )
    last: Exception | None = None
    for model in HF_PORTRAIT_MODELS:
        try:
            logger.info("HF scene image model=%s", model)
            img = _text_to_image_attempts(client, full_prompt, model)
            img.save(out_path, format="PNG")
            return
        except Exception as e:
            last = e
            logger.warning("HF scene model %s failed: %s", model, e)
    raise RuntimeError(f"Scene image generation failed on all models. Last error: {last}") from last


async def generate_scene_hf(niche: str, topic: str, out_path: str, hf_token: str, gender: str = "", origin: str = "") -> None:
    await asyncio.to_thread(generate_scene_sync, niche, topic, out_path, hf_token, gender, origin)


def generate_image_to_image_sync(
    image_path: str,
    prompt: str,
    out_path: str,
    hf_token: str,
    strength: float = 0.62,
) -> None:
    """Condition a new frame on the user's photo (identity-preserving img2img)."""
    import io
    from PIL import Image
    from huggingface_hub import InferenceClient

    with open(image_path, "rb") as f:
        raw = f.read()
    img = Image.open(io.BytesIO(raw)).convert("RGB")
    img.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    image_bytes = buf.getvalue()

    full_prompt = (
        f"{prompt.strip()} masterpiece, ultra detailed, photoreal, natural skin texture, "
        "sharp eyes, professional color grading, cinematic lighting, not cartoon, not illustration."
    )

    client = InferenceClient(token=hf_token)
    models = [m for m in HF_PORTRAIT_MODELS if "flux" not in m.lower()]
    last: Exception | None = None
    for model in models:
        lm = model.lower()
        try:
            if "turbo" in lm or "sdxl" in lm:
                for extra in (
                    {"negative_prompt": HF_NEGATIVE_PROMPT, "guidance_scale": 0.0},
                    {"negative_prompt": HF_NEGATIVE_PROMPT},
                    {},
                ):
                    try:
                        out = client.image_to_image(
                            image_bytes,
                            prompt=full_prompt,
                            model=model,
                            strength=strength,
                            **extra,
                        )
                        out.save(out_path, format="PNG")
                        return
                    except TypeError:
                        continue
                    except Exception as e:
                        last = e
                        logger.debug("HF img2img %s %s: %s", model, extra, e)
            else:
                for extra in (
                    {"negative_prompt": HF_NEGATIVE_PROMPT, "guidance_scale": 7.5},
                    {"negative_prompt": HF_NEGATIVE_PROMPT},
                    {},
                ):
                    try:
                        out = client.image_to_image(
                            image_bytes,
                            prompt=full_prompt,
                            model=model,
                            strength=strength,
                            **extra,
                        )
                        out.save(out_path, format="PNG")
                        return
                    except TypeError:
                        continue
                    except Exception as e:
                        last = e
                        logger.debug("HF img2img %s %s: %s", model, extra, e)
        except Exception as e:
            last = e
            logger.warning("HF img2img model %s failed: %s", model, e)

    err = RuntimeError(
        "Image-conditioned VFX frame failed on all HF img2img models. "
        "Check HF_TOKEN and model access. "
        f"Last error: {last}"
    )
    if last:
        raise err from last
    raise err
