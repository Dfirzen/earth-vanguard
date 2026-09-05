"""Build the deterministic 6x2 Vanguard combat spritesheet from its approved base."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageEnhance


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets/slice/forest/ships/ship-vanguard-base-v2.png"
OUTPUT = ROOT / "assets/slice/forest/ships/ship-vanguard-combat-v1.png"
PREVIEW = ROOT / "docs/asset-previews/vanguard-combat-sheet-v1-preview.png"
FRAME = (32, 40)


def cyan_pulse(image: Image.Image, strength: float) -> Image.Image:
    result = image.copy()
    pixels = result.load()
    for y in range(result.height):
        for x in range(result.width):
            red, green, blue, alpha = pixels[x, y]
            if alpha and blue > 120 and green > red * 1.35:
                pixels[x, y] = (
                    min(255, int(red * strength)),
                    min(255, int(green * strength)),
                    min(255, int(blue * strength)),
                    alpha,
                )
    return result


def bank(image: Image.Image, direction: int, brightness: float) -> Image.Image:
    narrowed = image.resize((28, 40), Image.Resampling.NEAREST)
    frame = Image.new("RGBA", FRAME)
    frame.alpha_composite(narrowed, (0 if direction < 0 else 4, 0))
    return ImageEnhance.Brightness(frame).enhance(brightness)


def fire(image: Image.Image, phase: int) -> Image.Image:
    result = cyan_pulse(image, 1.22 if phase == 0 else 1.38)
    pixels = result.load()
    muzzle_y = 2 if phase == 0 else 1
    for y in range(muzzle_y, 4):
        for x in range(15, 17):
            pixels[x, y] = (225, 255, 255, 255) if y == muzzle_y else (0, 229, 255, 255)
    return result


def hit(image: Image.Image) -> Image.Image:
    result = image.copy()
    pixels = result.load()
    for y in range(result.height):
        for x in range(result.width):
            red, green, blue, alpha = pixels[x, y]
            if not alpha:
                continue
            luminance = (red + green + blue) // 3
            pixels[x, y] = (255, min(235, luminance + 80), min(235, luminance + 80), alpha)
    return result


def main() -> None:
    base = Image.open(SOURCE).convert("RGBA")
    frames = [
        cyan_pulse(base, 0.78),
        cyan_pulse(base, 0.94),
        cyan_pulse(base, 1.10),
        cyan_pulse(base, 0.94),
        fire(base, 0),
        fire(base, 1),
        bank(base, -1, 0.88),
        bank(base, -1, 1.02),
        bank(base, 1, 0.88),
        bank(base, 1, 1.02),
        hit(base),
        Image.new("RGBA", FRAME),
    ]

    sheet = Image.new("RGBA", (FRAME[0] * 6, FRAME[1] * 2))
    for index, frame in enumerate(frames):
        sheet.alpha_composite(frame, ((index % 6) * FRAME[0], (index // 6) * FRAME[1]))

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)

    preview = Image.new("RGBA", (sheet.width * 4, sheet.height * 4), (9, 17, 31, 255))
    preview.alpha_composite(sheet.resize(preview.size, Image.Resampling.NEAREST))
    pixels = preview.load()
    for x in range(0, preview.width, FRAME[0] * 4):
        for y in range(preview.height):
            pixels[x, y] = (0, 229, 255, 150)
    for y in range(0, preview.height, FRAME[1] * 4):
        for x in range(preview.width):
            pixels[x, y] = (0, 229, 255, 150)
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    preview.save(PREVIEW)


if __name__ == "__main__":
    main()
