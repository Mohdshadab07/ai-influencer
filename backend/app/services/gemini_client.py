"""Shared Ollama client — runs locally, no API key needed."""

import asyncio
import logging
import httpx

logger = logging.getLogger(__name__)

OLLAMA_BASE = "http://localhost:11434"
MODEL = "llama3.1"
MAX_RETRIES = 3
BASE_DELAY = 5


async def generate_text(prompt: str) -> str:
    """Generate text using local Ollama (Llama 3.1 8B)."""
    for attempt in range(MAX_RETRIES):
        try:
            async with httpx.AsyncClient(timeout=120) as client:
                resp = await client.post(
                    f"{OLLAMA_BASE}/api/generate",
                    json={
                        "model": MODEL,
                        "prompt": prompt,
                        "stream": False,
                        "options": {"temperature": 0.8},
                    },
                )
                resp.raise_for_status()
                return resp.json()["response"].strip()
        except Exception as exc:
            if attempt < MAX_RETRIES - 1:
                delay = BASE_DELAY * (attempt + 1)
                logger.warning("Ollama call failed (attempt %d/%d): %s. Retrying in %ds...",
                               attempt + 1, MAX_RETRIES, str(exc)[:100], delay)
                await asyncio.sleep(delay)
            else:
                raise

    raise RuntimeError(f"Ollama generation failed after {MAX_RETRIES} retries")
