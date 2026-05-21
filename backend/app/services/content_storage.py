"""
Manages the local content output directory.

Every piece of generated content gets its own folder:

  content_output/
  └── {influencer_name}/
      └── {YYYY-MM-DD}_{short_id}/
          ├── metadata.json
          ├── topic.txt
          ├── caption.txt
          ├── hashtags.txt
          ├── title.txt
          ├── description.txt
          └── post_image.png
"""

import os
import json
from datetime import datetime
from app.config import get_settings


def get_content_dir(influencer_name: str, content_id: str) -> str:
    settings = get_settings()
    safe_name = _sanitize(influencer_name)
    short_id = content_id[:8]
    date_str = datetime.utcnow().strftime("%Y-%m-%d")
    folder = os.path.join(settings.content_output_dir, safe_name, f"{date_str}_{short_id}")
    os.makedirs(folder, exist_ok=True)
    return folder


def save_text_file(content_dir: str, filename: str, text: str) -> str:
    path = os.path.join(content_dir, filename)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)
    return path


def save_metadata(content_dir: str, metadata: dict) -> str:
    path = os.path.join(content_dir, "metadata.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2, default=str)
    return path


def save_binary_file(content_dir: str, filename: str, data: bytes) -> str:
    path = os.path.join(content_dir, filename)
    with open(path, "wb") as f:
        f.write(data)
    return path


def get_file_path(content_dir: str, filename: str) -> str:
    return os.path.join(content_dir, filename)


def to_web_url(abs_path: str) -> str:
    """Convert an absolute file path to a web-accessible URL."""
    settings = get_settings()
    if abs_path.startswith(settings.content_output_dir):
        rel = abs_path[len(settings.content_output_dir):].lstrip(os.sep)
        return f"/content_files/{rel}"
    if abs_path.startswith(settings.media_dir):
        rel = abs_path[len(settings.media_dir):].lstrip(os.sep)
        return f"/media/{rel}"
    return abs_path


def _sanitize(name: str) -> str:
    return "".join(c if c.isalnum() or c in ("-", "_") else "_" for c in name).strip("_").lower()
