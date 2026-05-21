import os
from pydantic_settings import BaseSettings
from functools import lru_cache

_project_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://saba@localhost:5432/influencer_platform"
    redis_url: str = ""

    ollama_url: str = "http://localhost:11434"

    free_tier_only: bool = False
    hf_token: str = ""

    allow_cartoon_avatar: bool = False

    mock_ai_services: bool = False
    media_dir: str = os.path.join(_project_root, "media")
    content_output_dir: str = os.path.join(_project_root, "content_output")

    class Config:
        env_file = os.path.join(
            os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
            ".env",
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
