import random
import logging
from app.config import get_settings
from app.services.content_storage import save_text_file

logger = logging.getLogger(__name__)

MOCK_TOPICS: dict[str, list[str]] = {
    "tech": [
        "5 AI tools that will replace your daily apps in 2026",
        "I tested the new Vision Pro 3 — here's what surprised me",
        "Why every developer needs to learn Rust right now",
        "The hidden iPhone feature Apple doesn't tell you about",
        "I built an app in 24 hours using only AI — here's how",
    ],
    "food": [
        "The 60-second pasta trick that changed my life",
        "I tried the most expensive ramen in Tokyo",
        "5 meals you can prep on Sunday for the entire week",
        "Why your fried rice never tastes like restaurant fried rice",
        "The secret ingredient in every Michelin-star dessert",
    ],
    "travel": [
        "I found the cheapest 5-star hotel in Bali — $40 a night",
        "3 hidden beaches in Greece tourists don't know about",
        "How I travel the world for free using credit card points",
        "The most dangerous road I've ever driven",
        "Why you should never skip Eastern Europe",
    ],
    "fitness": [
        "The 10-minute morning routine that replaced my gym",
        "Why you're doing push-ups wrong — and how to fix it",
        "I did 100 squats a day for 30 days — here's what happened",
        "The protein myth that's ruining your gains",
        "5 stretches to fix your desk posture permanently",
    ],
    "fashion": [
        "How to look expensive on a $50 budget",
        "The 5 wardrobe basics every man needs in 2026",
        "I wore only thrift store outfits for a week",
        "Why minimalist fashion is making a comeback",
        "The color theory trick that elevates any outfit",
    ],
    "lifestyle": [
        "My 5 AM morning routine that doubled my productivity",
        "How I decluttered my entire apartment in one weekend",
        "The journaling method that changed my mindset",
        "5 habits I quit that made me happier",
        "Why I stopped using social media for 30 days",
    ],
    "dance": [
        "Learn this viral TikTok dance in 60 seconds",
        "The hip-hop move that impresses everyone at parties",
        "I trained with a professional dancer for a day",
        "Why footwork is the most underrated dance skill",
        "3 easy dance transitions you need to learn",
    ],
}


async def generate_topic(niche: str, personality_traits: list[str], content_dir: str) -> str:
    """Generate a content topic and save it to the content directory."""
    settings = get_settings()

    if settings.mock_ai_services:
        normalized = niche.lower().strip()
        topic = None
        for key, topics in MOCK_TOPICS.items():
            if key in normalized:
                topic = random.choice(topics)
                break
        if not topic:
            topic = random.choice(MOCK_TOPICS.get("lifestyle", ["A day in my life"]))
    else:
        from app.services.gemini_client import generate_text

        traits_str = ", ".join(personality_traits) if personality_traits else "engaging and authentic"
        style = random.choice([
            "a bold hot take or unpopular opinion",
            "a personal story or experience",
            "a how-to or tutorial",
            "a myth-busting or surprising fact",
            "a before-and-after transformation",
            "a comparison or versus",
            "a behind-the-scenes moment",
            "a question that sparks debate",
            "a challenge or experiment result",
            "a review or honest opinion",
        ])
        prompt = (
            f"You are a creative content strategist for a {niche} influencer on Instagram. "
            f"Their personality is: {traits_str}. "
            f"Generate ONE catchy Instagram POST topic in the style of: {style}. "
            "IMPORTANT: Do NOT start with a number like '5' or '10'. "
            "Avoid listicle formats like '5 things...' or '10 ways...'. "
            "Make it feel personal, authentic, and scroll-stopping. "
            "Return only the topic title, nothing else. Keep it under 80 characters."
        )
        topic = await generate_text(prompt)

    save_text_file(content_dir, "topic.txt", topic)
    logger.info("Topic saved → %s/topic.txt", content_dir)
    return topic
