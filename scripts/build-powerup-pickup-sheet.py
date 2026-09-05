"""Build the deterministic 6x1 power-up pickup spritesheet."""

from __future__ import annotations

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets/slice/forest/pickups/pickup-power-v1.png"
PREVIEW = ROOT / "docs/asset-previews/pickup-power-v1-preview.png"
FRAME = (24, 24)


def build_frame(phase: int) -> Image.Image:
    frame = Image.new("RGBA", FRAME)
    pixels = frame.load()
    gold = [(212, 142, 0, 255), (239, 170, 0, 255), (255, 192, 0, 255)][phase % 3]
    bright = (255, 234, 128, 255)
    dark = (116, 69, 0, 255)
    green = [(74, 222, 128, 255), (134, 239, 172, 255)][phase % 2]

    # Stable octagonal capsule from x/y 3..20 (18 px physical reading area).
    for y in range(3, 21):
        inset = 2 if y in (3, 20) else 1 if y in (4, 19) else 0
        left, right = 3 + inset, 20 - inset
        for x in range(left, right + 1):
            is_edge = x in (left, right) or y in (3, 20)
            pixels[x, y] = dark if is_edge else gold

    # Inner dark plate and a compact, legible pixel P.
    for y in range(7, 17):
        for x in range(8, 16):
            pixels[x, y] = (18, 48, 44, 255)
    for y in range(8, 16):
        pixels[9, y] = green
        pixels[10, y] = green
    for x in range(11, 14):
        pixels[x, 8] = green
        pixels[x, 9] = green
        pixels[x, 12] = green
        pixels[x, 13] = green
    pixels[14, 10] = green
    pixels[14, 11] = green

    # Six-step rotating glint, outside the physical core but inside the cell.
    orbit = [(11, 1), (21, 6), (21, 17), (12, 22), (2, 17), (2, 6)]
    ox, oy = orbit[phase]
    pixels[ox, oy] = bright
    return frame


def main() -> None:
    frames = [build_frame(phase) for phase in range(6)]
    sheet = Image.new("RGBA", (FRAME[0] * 6, FRAME[1]))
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
            pixels[x, y] = (255, 183, 3, 190)
    for x in range(preview.width):
        pixels[x, 0] = (255, 183, 3, 190)
        pixels[x, preview.height - 1] = (255, 183, 3, 190)
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    preview.save(PREVIEW)


if __name__ == "__main__":
    main()
