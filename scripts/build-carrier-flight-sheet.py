"""Build the deterministic 6x1 Carrier flight sheet from its approved base."""

from __future__ import annotations

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets/slice/forest/enemies/enemy-carrier-base-v1.png"
OUTPUT = ROOT / "assets/slice/forest/enemies/enemy-carrier-flight-v1.png"
PREVIEW = ROOT / "docs/asset-previews/enemy-carrier-flight-v1-preview.png"
FRAME = (40, 40)


def gold_pulse(image: Image.Image, strength: float) -> Image.Image:
    result = image.copy()
    pixels = result.load()
    for y in range(result.height):
        for x in range(result.width):
            red, green, blue, alpha = pixels[x, y]
            if alpha and red > 100 and green > 55 and red > blue * 1.6:
                pixels[x, y] = (
                    min(255, int(red * strength)),
                    min(255, int(green * strength)),
                    min(255, int(blue * max(0.9, strength))),
                    alpha,
                )
    return result


def hit_frame(image: Image.Image, peak: bool) -> Image.Image:
    result = image.copy()
    pixels = result.load()
    for y in range(result.height):
        for x in range(result.width):
            red, green, blue, alpha = pixels[x, y]
            if not alpha:
                continue
            if peak:
                luminance = (red + green + blue) // 3
                pixels[x, y] = (255, min(255, luminance + 145), min(225, luminance + 80), alpha)
            elif red > 100 and red > blue * 1.4:
                pixels[x, y] = (255, min(255, green + 70), min(255, blue + 30), alpha)
    # The green core previews the guaranteed power-up without changing the hull.
    core = (127, 255, 117, 255) if peak else (202, 255, 105, 255)
    pixels[19, 20] = core
    pixels[20, 20] = core
    return result


def main() -> None:
    base = Image.open(SOURCE).convert("RGBA")
    if base.size != FRAME:
        raise ValueError(f"Expected {FRAME}, got {base.size}")

    frames = [
        gold_pulse(base, 0.76),
        gold_pulse(base, 0.94),
        gold_pulse(base, 1.10),
        gold_pulse(base, 0.94),
        hit_frame(base, False),
        hit_frame(base, True),
    ]

    sheet = Image.new("RGBA", (FRAME[0] * 6, FRAME[1]))
    for index, frame in enumerate(frames):
        sheet.alpha_composite(frame, (index * FRAME[0], 0))

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)

    scale = 4
    preview = Image.new("RGBA", (sheet.width * scale, sheet.height * scale), (9, 17, 31, 255))
    preview.alpha_composite(sheet.resize(preview.size, Image.Resampling.NEAREST))
    pixels = preview.load()
    for x in range(0, preview.width, FRAME[0] * scale):
        for y in range(preview.height):
            pixels[x, y] = (255, 183, 3, 190)
    for x in range(preview.width):
        pixels[x, 0] = (255, 183, 3, 190)
        pixels[x, preview.height - 1] = (255, 183, 3, 190)
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    preview.save(PREVIEW)


if __name__ == "__main__":
    main()
