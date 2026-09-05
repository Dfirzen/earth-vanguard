"""Build the deterministic 7x1 light-explosion effect spritesheet."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets/slice/forest/effects/fx-explosion-light-v1.png"
PREVIEW = ROOT / "docs/asset-previews/fx-explosion-light-v1-preview.png"
FRAME = (48, 48)


def centered_box(radius: int) -> tuple[int, int, int, int]:
    return 24 - radius, 24 - radius, 23 + radius, 23 + radius


def build_frame(phase: int) -> Image.Image:
    frame = Image.new("RGBA", FRAME)
    draw = ImageDraw.Draw(frame)
    white = (255, 255, 239, 255)
    yellow = (255, 226, 76, 255)
    orange = (255, 126, 25, 255)
    coral = (255, 52, 82, 245)

    if phase <= 3:
        radii = (3, 7, 12, 17)
        radius = radii[phase]
        draw.ellipse(centered_box(radius), fill=coral)
        if radius >= 7:
            draw.ellipse(centered_box(radius - 4), fill=orange)
        if radius >= 12:
            draw.ellipse(centered_box(radius - 8), fill=yellow)
        draw.rectangle((22, 22, 25, 25), fill=white)
        arm = 3 + phase * 2
        draw.rectangle((24 - arm, 23, 23 + arm, 24), fill=yellow)
        draw.rectangle((23, 24 - arm, 24, 23 + arm), fill=white)
    elif phase == 4:
        draw.ellipse(centered_box(20), outline=orange, width=3)
        draw.ellipse(centered_box(14), outline=yellow, width=2)
        for x, y in ((23, 1), (23, 43), (1, 23), (43, 23), (7, 7), (39, 7), (7, 39), (39, 39)):
            draw.rectangle((x, y, x + 3, y + 3), fill=coral)
    elif phase == 5:
        for x, y in ((22, 0), (22, 44), (0, 22), (44, 22), (5, 5), (40, 5), (5, 40), (40, 40), (13, 2), (33, 43)):
            draw.rectangle((x, y, x + 2, y + 2), fill=(255, 104, 42, 210))
    else:
        for x, y in ((3, 3), (42, 4), (4, 42), (41, 41), (22, 1), (1, 22), (44, 24), (25, 44)):
            draw.rectangle((x, y, x + 1, y + 1), fill=(255, 74, 104, 125))
    return frame


def main() -> None:
    frames = [build_frame(phase) for phase in range(7)]
    sheet = Image.new("RGBA", (FRAME[0] * 7, FRAME[1]))
    for index, frame in enumerate(frames):
        sheet.alpha_composite(frame, (index * FRAME[0], 0))

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)

    scale = 3
    preview = Image.new("RGBA", (sheet.width * scale, sheet.height * scale), (9, 17, 31, 255))
    preview.alpha_composite(sheet.resize(preview.size, Image.Resampling.NEAREST))
    pixels = preview.load()
    for x in range(0, preview.width, FRAME[0] * scale):
        for y in range(preview.height):
            pixels[x, y] = (255, 126, 25, 180)
    for x in range(preview.width):
        pixels[x, 0] = (255, 126, 25, 180)
        pixels[x, preview.height - 1] = (255, 126, 25, 180)
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    preview.save(PREVIEW)


if __name__ == "__main__":
    main()
