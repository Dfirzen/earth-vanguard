"""Build the deterministic 5x1 light-impact effect spritesheet."""

from __future__ import annotations

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets/slice/forest/effects/fx-hit-light-v1.png"
PREVIEW = ROOT / "docs/asset-previews/fx-hit-light-v1-preview.png"
FRAME = (24, 24)


def put_symmetric(pixels, points, color):
    for x, y in points:
        for px, py in {(x, y), (23 - x, y), (x, 23 - y), (23 - x, 23 - y)}:
            pixels[px, py] = color


def build_frame(phase: int) -> Image.Image:
    frame = Image.new("RGBA", FRAME)
    pixels = frame.load()
    white = (255, 255, 255, 255)
    cyan = (44, 238, 255, 255)
    magenta = (255, 38, 166, 255)
    fade = (255, 99, 190, 160)

    if phase == 0:
        for y in range(10, 14):
            for x in range(10, 14):
                pixels[x, y] = white if 11 <= x <= 12 and 11 <= y <= 12 else cyan
    elif phase == 1:
        for x in range(6, 18):
            pixels[x, 11] = cyan
            pixels[x, 12] = cyan
        for y in range(6, 18):
            pixels[11, y] = magenta
            pixels[12, y] = magenta
        for y in range(10, 14):
            for x in range(10, 14):
                pixels[x, y] = white
    elif phase == 2:
        put_symmetric(pixels, [(8, 5), (9, 5), (6, 7), (5, 8), (5, 9)], magenta)
        put_symmetric(pixels, [(9, 8), (8, 9)], cyan)
        for y in range(10, 14):
            for x in range(10, 14):
                pixels[x, y] = white
    elif phase == 3:
        put_symmetric(pixels, [(4, 3), (7, 6), (10, 2), (2, 10)], magenta)
        put_symmetric(pixels, [(8, 8)], cyan)
    else:
        put_symmetric(pixels, [(2, 1), (6, 4), (9, 2), (3, 8)], fade)
    return frame


def main() -> None:
    frames = [build_frame(phase) for phase in range(5)]
    sheet = Image.new("RGBA", (FRAME[0] * 5, FRAME[1]))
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
            pixels[x, y] = (44, 238, 255, 160)
    for x in range(preview.width):
        pixels[x, 0] = (44, 238, 255, 160)
        pixels[x, preview.height - 1] = (44, 238, 255, 160)
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    preview.save(PREVIEW)


if __name__ == "__main__":
    main()
