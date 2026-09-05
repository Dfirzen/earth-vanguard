"""Remove a light neutral background connected to an image edge.

This preserves enclosed light details, which is important for sprite emitters.
"""

from __future__ import annotations

import argparse
from collections import deque
from pathlib import Path

from PIL import Image


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--minimum-channel", type=int, default=190)
    parser.add_argument("--maximum-spread", type=int, default=42)
    args = parser.parse_args()

    image = Image.open(args.input).convert("RGBA")
    pixels = image.load()
    width, height = image.size
    visited = bytearray(width * height)
    queue: deque[tuple[int, int]] = deque()

    def eligible(x: int, y: int) -> bool:
        red, green, blue, _ = pixels[x, y]
        return min(red, green, blue) >= args.minimum_channel and max(red, green, blue) - min(red, green, blue) <= args.maximum_spread

    def enqueue(x: int, y: int) -> None:
        index = y * width + x
        if not visited[index] and eligible(x, y):
            visited[index] = 1
            queue.append((x, y))

    for x in range(width):
        enqueue(x, 0)
        enqueue(x, height - 1)
    for y in range(height):
        enqueue(0, y)
        enqueue(width - 1, y)

    while queue:
        x, y = queue.popleft()
        if x > 0:
            enqueue(x - 1, y)
        if x + 1 < width:
            enqueue(x + 1, y)
        if y > 0:
            enqueue(x, y - 1)
        if y + 1 < height:
            enqueue(x, y + 1)

    output = Image.new("RGBA", image.size)
    output_pixels = output.load()
    for y in range(height):
        row = y * width
        for x in range(width):
            red, green, blue, _ = pixels[x, y]
            output_pixels[x, y] = (red, green, blue, 0 if visited[row + x] else 255)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    output.save(args.output)


if __name__ == "__main__":
    main()
