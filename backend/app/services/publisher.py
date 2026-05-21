import logging

logger = logging.getLogger(__name__)


async def publish_content(
    platform: str,
    post_image_path: str,
    caption: str,
    hashtags: list[str],
) -> dict:
    """
    Publish the post image to a social media platform.
    MVP: logs the action and returns a mock result.
    Real integrations (Instagram Graph API, TikTok, YouTube Data API)
    would be implemented here.
    """
    full_caption = f"{caption}\n\n{' '.join(hashtags)}"

    logger.info(
        "Publishing to %s — image: %s, caption: %s",
        platform, post_image_path, full_caption[:80],
    )

    return {
        "platform": platform,
        "status": "mock_published",
        "post_url": f"https://{platform}.com/p/mock-post-id",
        "message": f"Content ready for {platform}. Connect your {platform} account to enable auto-publishing.",
    }
