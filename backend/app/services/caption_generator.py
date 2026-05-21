import json
import logging
from app.config import get_settings
from app.services.content_storage import save_text_file

logger = logging.getLogger(__name__)


async def generate_metadata(
    topic_context: str,
    topic: str,
    niche: str,
    personality_traits: list[str],
    platform: str,
    content_dir: str,
) -> dict:
    """
    Generate optimized post metadata (caption, hashtags, title, description)
    from the topic using Ollama.

    Returns {"caption": str, "hashtags": list[str], "title": str, "description": str}
    """
    settings = get_settings()

    if settings.mock_ai_services:
        result = _mock_metadata(niche, topic)
    else:
        from app.services.gemini_client import generate_text

        traits_str = ", ".join(personality_traits) if personality_traits else "authentic and engaging"
        prompt = (
            "You are an expert Instagram content strategist. "
            "Generate optimized metadata for an Instagram IMAGE POST. "
            "The post features an AI influencer sharing insights on the given topic.\n\n"
            "Return a JSON object with exactly these keys:\n"
            '  "title": a catchy post title (max 80 chars)\n'
            '  "caption": an engaging Instagram caption with emoji and a CTA (max 250 chars)\n'
            '  "hashtags": an array of 8-12 relevant hashtags (each starting with #)\n'
            '  "description": a short SEO-friendly description (max 200 chars)\n\n'
            "Return ONLY the JSON object, no other text, no markdown fences.\n\n"
            f"Platform: {platform}\n"
            f"Niche: {niche}\n"
            f"Influencer personality: {traits_str}\n"
            f"Topic: {topic}\n\n"
            f"Context/notes:\n{topic_context}"
        )

        raw = await generate_text(prompt)
        if raw.startswith("```"):
            raw = raw.split("\n", 1)[1].rsplit("```", 1)[0].strip()
        try:
            result = json.loads(raw)
        except json.JSONDecodeError:
            logger.warning("Failed to parse metadata JSON, using fallback. Raw: %s", raw[:200])
            result = _mock_metadata(niche, topic)

    save_text_file(content_dir, "caption.txt", result.get("caption", ""))
    save_text_file(content_dir, "hashtags.txt", "\n".join(result.get("hashtags", [])))
    save_text_file(content_dir, "title.txt", result.get("title", topic))
    save_text_file(content_dir, "description.txt", result.get("description", ""))

    logger.info("Metadata generated → %s/", content_dir)
    return result


MOCK_METADATA_BY_NICHE = {
    "tech": {
        "title": "This Changes Everything About Tech in 2026",
        "caption": "I spent weeks testing this and the results blew my mind. Drop your thoughts below!",
        "hashtags": ["#tech", "#ai", "#innovation", "#gadgets", "#techreview", "#coding", "#future", "#2026trends"],
        "description": "Deep dive into the latest tech trends and tools that are reshaping how we work and live.",
    },
    "food": {
        "title": "The Recipe Hack Nobody Told You About",
        "caption": "Once you try this, you'll never go back. Save this for later! Tag someone who needs to see this.",
        "hashtags": ["#foodie", "#recipe", "#cooking", "#foodtok", "#homecooking", "#chef", "#yummy", "#mealprep"],
        "description": "A game-changing cooking technique that transforms everyday ingredients into restaurant-quality dishes.",
    },
    "fitness": {
        "title": "I Did This for 30 Days — Here Are My Results",
        "caption": "The transformation was REAL. This routine changed everything for me. Are you ready to try it?",
        "hashtags": ["#fitness", "#workout", "#gym", "#health", "#fitfam", "#motivation", "#gains", "#transformation"],
        "description": "A practical fitness routine that delivers real results without spending hours at the gym.",
    },
    "travel": {
        "title": "The Hidden Spot Tourists Don't Know About",
        "caption": "I couldn't believe this place existed. Would you visit? Comment below!",
        "hashtags": ["#travel", "#wanderlust", "#explore", "#adventure", "#travelgram", "#vacation", "#hiddenspots", "#traveltok"],
        "description": "Exploring an off-the-beaten-path destination that offers incredible experiences.",
    },
}

DEFAULT_METADATA = {
    "title": "You Need to See This",
    "caption": "This completely changed my perspective. What do you think? Let me know in the comments.",
    "hashtags": ["#lifestyle", "#viral", "#trending", "#motivation", "#inspiration", "#content", "#aiinfluencer", "#daily"],
    "description": "Sharing insights and experiences that can transform how you think about everyday life.",
}


def _mock_metadata(niche: str, topic: str) -> dict:
    normalized = niche.lower().strip()
    for key, meta in MOCK_METADATA_BY_NICHE.items():
        if key in normalized:
            meta = meta.copy()
            meta["title"] = topic
            return meta
    result = DEFAULT_METADATA.copy()
    result["title"] = topic
    return result
