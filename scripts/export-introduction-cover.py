# /// script
# requires-python = ">=3.9"
# dependencies = ["Pillow==11.3.0"]
# ///
"""Export the OpenDoers introduction cover."""

from pathlib import Path

from PIL import Image, ImageColor


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"


def background(size):
    colors = [ImageColor.getrgb(color) for color in ("#D9E8D9", "#F2F3DF", "#FDE5C5")]
    gradient = Image.new("RGB", (256, 256))
    pixels = []
    for y in range(256):
        for x in range(256):
            position = (0.63 * x + 0.37 * (255 - y)) / 255
            segment = int(position >= 0.5)
            start, end = colors[segment : segment + 2]
            fraction = position * 2 - segment
            pixels.append(tuple(round(a + (b - a) * fraction) for a, b in zip(start, end)))
    gradient.putdata(pixels)
    return gradient.resize(size, Image.Resampling.BICUBIC)


def place_mark(canvas, mark, width, center_y):
    height = round(mark.height * width / mark.width)
    logo = mark.resize((width, height), Image.Resampling.LANCZOS)
    canvas.paste(logo, ((canvas.width - width) // 2, center_y - height // 2), logo)


def main():
    mark = Image.open(PUBLIC / "brand/icon.png").convert("RGBA")
    cover = background((1600, 900))
    place_mark(cover, mark, width=320, center_y=450)
    cover.save(PUBLIC / "images/introducing-opendoers.webp", quality=90, method=6)


if __name__ == "__main__":
    main()
