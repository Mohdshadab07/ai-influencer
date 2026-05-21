"""Assemble a vertical MP4 from a still using ffmpeg (Ken Burns–style motion)."""

from __future__ import annotations

import logging
import shutil
import subprocess

logger = logging.getLogger(__name__)


def ffmpeg_available() -> bool:
    return shutil.which("ffmpeg") is not None


def compose_vertical_mp4(
    image_path: str,
    out_mp4: str,
    duration_sec: float = 6.0,
    fps: int = 30,
) -> None:
    """
    Create a 1080x1920 H.264 clip with a slow zoom from a single keyframe.
    """
    if not ffmpeg_available():
        raise RuntimeError(
            "ffmpeg is not installed. Install ffmpeg (e.g. brew install ffmpeg) "
            "or use the Docker image which includes it."
        )

    frames = max(30, int(duration_sec * fps))
    zoom_step = 0.14 / float(frames)

    vf = (
        "scale=4500:-1:flags=lanczos,"
        f"zoompan=z='min(zoom+{zoom_step:.8f},1.16)':d={frames}:"
        "x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
        f"s=1080x1920:fps={fps}"
    )

    cmd = [
        "ffmpeg",
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-loop",
        "1",
        "-i",
        image_path,
        "-vf",
        vf,
        "-t",
        str(duration_sec),
        "-pix_fmt",
        "yuv420p",
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        out_mp4,
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        err = (proc.stderr or proc.stdout or "").strip() or f"exit {proc.returncode}"
        logger.error("ffmpeg failed: %s", err)
        raise RuntimeError(f"ffmpeg failed: {err}")
