"""Dynamic VFX video templates — prompt packs for cinematic vertical clips."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class VfxTemplate:
    id: str
    label: str
    emoji: str
    description: str
    scene: str

    def build_prompt(self, intensity: int, extra: str = "") -> str:
        scene = self.scene.strip()
        bits = [
            scene,
            f"VFX intensity around {intensity} percent.",
            "Vertical 9:16 framing, cinematic motion blur hints, dramatic Hollywood blockbuster look.",
            "Single clear hero subject matching the reference person, photoreal, not cartoon.",
        ]
        if extra.strip():
            bits.append(extra.strip())
        return " ".join(bits)


VFX_VIDEO_TEMPLATES: dict[str, VfxTemplate] = {
    "dinosaur_chase": VfxTemplate(
        id="dinosaur_chase",
        label="Dino Chase",
        emoji="\U0001f996",
        description="T-Rex behind you — sprint toward camera, dust and debris",
        scene=(
            "Photoreal action shot: the same person from the reference photo sprinting toward camera, "
            "face shows panic and exhaustion, hair and clothes whipping in wind; behind them a massive "
            "T-Rex dinosaur emerges from dust and smoke, jaws open, city street or jungle path, "
            "motion streaks, camera shake energy, golden hour rim light"
        ),
    ),
    "meteor_strike": VfxTemplate(
        id="meteor_strike",
        label="Meteor Strike",
        emoji="\u2604\ufe0f",
        description="Fireball in the sky, shockwave glow, shielding face",
        scene=(
            "Photoreal disaster movie still: the same person from the reference recoiling as a burning meteor "
            "streaks down behind them, orange atmospheric haze, sparks, lens flare, debris silhouettes, "
            "wide-eyed shock expression"
        ),
    ),
    "explosion_escape": VfxTemplate(
        id="explosion_escape",
        label="Explosion Run",
        emoji="\U0001f4a5",
        description="Huge fireball behind — dive forward, embers",
        scene=(
            "Photoreal VFX: the same person from the reference running from a gigantic practical explosion, "
            "fireball and black smoke rolling, heat distortion, flying embers, heroic action pose, "
            "cinematic backlight"
        ),
    ),
    "alien_abduction": VfxTemplate(
        id="alien_abduction",
        label="Beam Up",
        emoji="\U0001f6f8",
        description="Green tractor beam, debris floating, stunned look",
        scene=(
            "Sci-fi photoreal: the same person from the reference caught in a bright green anti-gravity beam "
            "from a UFO above, dust and leaves spiraling upward, night field, dramatic rim light, awe and fear"
        ),
    ),
    "tsunami_wave": VfxTemplate(
        id="tsunami_wave",
        label="Giant Wave",
        emoji="\U0001f30a",
        description="Massive wall of water towering behind",
        scene=(
            "Photoreal: the same person from the reference sprinting on a coastal road as a colossal tsunami "
            "wave towers behind, spray mist, storm clouds, desperate expression, cinematic scale"
        ),
    ),
    "cyber_glitch": VfxTemplate(
        id="cyber_glitch",
        label="Cyber Glitch",
        emoji="\U0001f4bb",
        description="Neon alley, glitch HUD, reflective rain",
        scene=(
            "Cyberpunk photoreal: the same person from the reference in a rain-slick neon alley, "
            "holographic UI glitching around them, magenta and cyan rim light, reflective puddles, tense face"
        ),
    ),
    "superhero_lift": VfxTemplate(
        id="superhero_lift",
        label="Hero Lift",
        emoji="\U0001f9b8",
        description="Wind, energy aura, confident upward gaze",
        scene=(
            "Cinematic photoreal: the same person from the reference hovering slightly with swirling wind and "
            "electric energy aura, debris orbiting, city skyline sunset, determined heroic expression"
        ),
    ),
    "horde_chase": VfxTemplate(
        id="horde_chase",
        label="Horde Behind",
        emoji="\U0001f9df",
        description="Fog tunnel, silhouettes chasing from behind",
        scene=(
            "Dark thriller photoreal: the same person from the reference running down a foggy tunnel, "
            "silhouettes of a pursuing horde far behind, flashlight rim, shallow depth, fearful glance back"
        ),
    ),
}


def list_vfx_templates() -> list[dict[str, str]]:
    return [
        {
            "id": t.id,
            "label": t.label,
            "emoji": t.emoji,
            "description": t.description,
        }
        for t in VFX_VIDEO_TEMPLATES.values()
    ]
