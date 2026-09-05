"""Build the deterministic 3x1 Vanguard primary projectile spritesheet."""

from __future__ import annotations

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets/slice/forest/projectiles/projectile-vanguard-primary-v1.png"
PREVIEW = ROOT / "docs/asset-previews/projectile-vanguard-primary-v1-preview.png"
FRAME = (8, 20)


def build_frame(phase: int) -> Image.Image:
    frame = Image.new("RGBA", FRAME)
    pixels = frame.load()
    cyan = [(0, 166, 204, 255), (0, 229, 255, 255), (76, 247, 255, 255)][phase]
    bright = [(155, 250, 255, 255), (225, 255, 255, 255), (255, 255, 255, 255)][phase]
    dim = [(0, 95, 132, 190), (0, 132, 170, 210), (0, 184, 214, 230)][phase]

    # Narrow plasma spear: fixed 4 px hit-reading core with a phase-shifted tail.
    for y in range(2, 17):
        pixels[2, y] = cyan
        pixels[3, y] = bright
        pixels[4, y] = bright
        pixels[5, y] = cyan
    pixels[3, 0] = cyan
    pixels[4, 0] = cyan
    pixels[2, 1] = cyan
    pixels[3, 1] = bright
    pixels[4, 1] = bright
    pixels[5, 1] = cyan

    tail_length = (1, 2, 3)[phase]
    for offset in range(tail_length):
        y = 17 + offset
        pixels[3, y] = dim
        pixels[4, y] = dim
    return frame


def main() -> None:
    frames = [build_frame(phase) for phase in range(3)]
    sheet = Image.new("RGBA", (FRAME[0] * 3, FRAME[1]))
    for index, frame in enumerate(frames):
        sheet.alpha_composite(frame, (index * FRAME[0], 0))

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)

    scale = 10
    preview = Image.new("RGBA", (sheet.width * scale, sheet.height * scale), (9, 17, 31, 255))
    preview.alpha_composite(sheet.resize(preview.size, Image.Resampling.NEAREST))
    pixels = preview.load()
    for x in range(0, preview.width, FRAME[0] * scale):
        for y in range(preview.height):
            pixels[x, y] = (0, 229, 255, 180)
    for x in range(preview.width):
        pixels[x, 0] = (0, 229, 255, 180)
        pixels[x, preview.height - 1] = (0, 229, 255, 180)
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    preview.save(PREVIEW)


if __name__ == "__main__":
    main()
