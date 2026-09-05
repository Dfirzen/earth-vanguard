"""Build the deterministic 4x1 Basic flight sheet from its approved base."""

from __future__ import annotations

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets/slice/forest/enemies/enemy-basic-base-v1.png"
OUTPUT = ROOT / "assets/slice/forest/enemies/enemy-basic-flight-v1.png"
PREVIEW = ROOT / "docs/asset-previews/enemy-basic-flight-v1-preview.png"
FRAME = (28, 28)


def magenta_pulse(image: Image.Image, strength: float) -> Image.Image:
    """Pulse only the Basic's hostile magenta light, preserving silhouette/alpha."""
    result = image.copy()
    pixels = result.load()
    for y in range(result.height):
        for x in range(result.width):
            red, green, blue, alpha = pixels[x, y]
            if alpha and red > 100 and blue > 55 and red > green * 1.25:
                pixels[x, y] = (
                    min(255, int(red * strength)),
                    min(255, int(green * strength)),
                    min(255, int(blue * strength)),
                    alpha,
                )
    return result


def telegraph(image: Image.Image, peak: bool) -> Image.Image:
    result = magenta_pulse(image, 1.42 if peak else 1.18)
    pixels = result.load()
    # Compact charge light stays inside the approved 28 x 28 cell and on-axis.
    charge = (255, 238, 255, 255) if peak else (255, 67, 207, 255)
    glow = (255, 37, 183, 255)
    pixels[13, 21] = charge
    pixels[14, 21] = charge
    if peak:
        pixels[12, 21] = glow
        pixels[15, 21] = glow
        pixels[13, 22] = glow
        pixels[14, 22] = glow
    return result


def main() -> None:
    base = Image.open(SOURCE).convert("RGBA")
    if base.size != FRAME:
        raise ValueError(f"Expected {FRAME}, got {base.size}")

    frames = [
        magenta_pulse(base, 0.78),
        magenta_pulse(base, 1.04),
        telegraph(base, False),
        telegraph(base, True),
    ]

    sheet = Image.new("RGBA", (FRAME[0] * len(frames), FRAME[1]))
    for index, frame in enumerate(frames):
        sheet.alpha_composite(frame, (index * FRAME[0], 0))

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)

    scale = 6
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
