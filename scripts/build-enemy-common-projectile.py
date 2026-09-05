"""Build the deterministic 4x1 common enemy projectile spritesheet."""

from __future__ import annotations

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets/slice/forest/projectiles/projectile-enemy-common-v1.png"
PREVIEW = ROOT / "docs/asset-previews/projectile-enemy-common-v1-preview.png"
FRAME = (12, 12)


def build_frame(phase: int) -> Image.Image:
    frame = Image.new("RGBA", FRAME)
    pixels = frame.load()

    # Stable eight-pixel threat silhouette with a darker outer corona.
    corona = (126, 0, 79, 210)
    edge = (255, 0, 108, 255)
    plasma = (255, 55, 170, 255)
    core = (255, 232, 249, 255)
    rows = {
        2: (5, 6),
        3: (4, 7),
        4: (3, 8),
        5: (2, 9),
        6: (2, 9),
        7: (3, 8),
        8: (4, 7),
        9: (5, 6),
    }
    for y, (left, right) in rows.items():
        for x in range(left, right + 1):
            pixels[x, y] = edge if x in (left, right) else plasma
    pixels[5, 5] = core
    pixels[6, 5] = core
    pixels[5, 6] = core
    pixels[6, 6] = core

    # One dim corona pixel travels clockwise; collision-relevant core never moves.
    orbit = [(5, 1), (10, 5), (6, 10), (1, 6)]
    ox, oy = orbit[phase]
    pixels[ox, oy] = corona
    return frame


def main() -> None:
    frames = [build_frame(phase) for phase in range(4)]
    sheet = Image.new("RGBA", (FRAME[0] * 4, FRAME[1]))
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
            pixels[x, y] = (255, 0, 108, 180)
    for x in range(preview.width):
        pixels[x, 0] = (255, 0, 108, 180)
        pixels[x, preview.height - 1] = (255, 0, 108, 180)
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    preview.save(PREVIEW)


if __name__ == "__main__":
    main()
