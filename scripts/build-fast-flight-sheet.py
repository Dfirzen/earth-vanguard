"""Build the deterministic 4x1 Fast flight sheet from its approved v2 base."""

from __future__ import annotations

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets/slice/forest/enemies/enemy-fast-base-v2.png"
OUTPUT = ROOT / "assets/slice/forest/enemies/enemy-fast-flight-v1.png"
PREVIEW = ROOT / "docs/asset-previews/enemy-fast-flight-v1-preview.png"
FRAME = (24, 28)


def magenta_pulse(image: Image.Image, strength: float) -> Image.Image:
    result = image.copy()
    pixels = result.load()
    for y in range(result.height):
        for x in range(result.width):
            red, green, blue, alpha = pixels[x, y]
            if alpha and red > 100 and red > green * 1.3 and blue > 45:
                pixels[x, y] = (
                    min(255, int(red * strength)),
                    min(255, int(green * strength)),
                    min(255, int(blue * strength)),
                    alpha,
                )
    return result


def attack_charge(image: Image.Image, peak: bool) -> Image.Image:
    """Strengthen the on-axis weapon light without moving the ship silhouette."""
    result = magenta_pulse(image, 1.45 if peak else 1.18)
    pixels = result.load()
    core = (255, 244, 255, 255) if peak else (255, 78, 190, 255)
    glow = (255, 30, 144, 255)
    pixels[11, 24] = core
    pixels[12, 24] = core
    if peak:
        pixels[10, 24] = glow
        pixels[13, 24] = glow
        pixels[11, 25] = glow
        pixels[12, 25] = glow
    return result


def main() -> None:
    base = Image.open(SOURCE).convert("RGBA")
    if base.size != FRAME:
        raise ValueError(f"Expected {FRAME}, got {base.size}")

    frames = [
        magenta_pulse(base, 0.82),
        magenta_pulse(base, 1.08),
        attack_charge(base, False),
        attack_charge(base, True),
    ]

    sheet = Image.new("RGBA", (FRAME[0] * 4, FRAME[1]))
    for index, frame in enumerate(frames):
        sheet.alpha_composite(frame, (index * FRAME[0], 0))

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)

    scale = 7
    preview = Image.new("RGBA", (sheet.width * scale, sheet.height * scale), (9, 17, 31, 255))
    preview.alpha_composite(sheet.resize(preview.size, Image.Resampling.NEAREST))
    pixels = preview.load()
    for x in range(0, preview.width, FRAME[0] * scale):
        for y in range(preview.height):
            pixels[x, y] = (255, 37, 183, 190)
    for x in range(preview.width):
        pixels[x, 0] = (255, 37, 183, 190)
        pixels[x, preview.height - 1] = (255, 37, 183, 190)
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    preview.save(PREVIEW)


if __name__ == "__main__":
    main()
