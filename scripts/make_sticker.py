#!/usr/bin/env python3
"""Turn a drawing into a die-cut sticker for the site's sticker album.

    uv run --with pillow scripts/make_sticker.py drawing.png public/images/stickers/name.webp

Transparent drawings are used as they are. A drawing on a plain light
background has that background removed first (only the part touching the edge
of the image, so white details inside the drawing survive).
Then add the sticker to src/data/stickers.ts.
"""
import argparse
from PIL import Image, ImageChops, ImageDraw, ImageFilter

SIZE = 900      # output side, px
ART = 770       # longest side of the drawing inside it, px


def remove_background(im, tolerance):
    rgb = Image.new("RGB", (im.width + 2, im.height + 2), im.convert("RGB").getpixel((0, 0)))
    rgb.paste(im.convert("RGB"), (1, 1))
    key = (255, 0, 254)
    ImageDraw.floodfill(rgb, (0, 0), key, thresh=tolerance)
    r, g, b = rgb.crop((1, 1, im.width + 1, im.height + 1)).split()
    hit = ImageChops.multiply(
        ImageChops.multiply(r.point(lambda v: 255 * (v == 255)), g.point(lambda v: 255 * (v == 0))),
        b.point(lambda v: 255 * (v == 254)))
    out = im.convert("RGBA")
    out.putalpha(ImageChops.invert(hit).filter(ImageFilter.GaussianBlur(0.8)))
    return out


def grow(mask, radius):
    """Dilate with a round brush: blur, then threshold low."""
    for _ in range(3):
        mask = mask.filter(ImageFilter.GaussianBlur(radius / 3)).point(lambda v: 255 if v > 26 else 0)
    return mask


def die_cut(im, border, tolerance):
    if im.convert("RGBA").getchannel("A").getextrema()[0] == 255:
        im = remove_background(im, tolerance)
    im = im.convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda v: 255 * (v > 40)).getbbox())
    scale = ART / max(im.size)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    art = Image.new("RGBA", (SIZE, SIZE))
    art.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2))

    shape = art.getchannel("A").point(lambda v: 255 * (v > 90))
    if border:
        shape = grow(shape, border)
    # Fill holes: whatever the outside cannot reach belongs to the sticker.
    outside = shape.copy()
    ImageDraw.floodfill(outside, (0, 0), 128)
    shape = outside.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.GaussianBlur(1.2))

    white = Image.new("RGBA", (SIZE, SIZE), (255, 255, 255, 255))
    sticker = Image.alpha_composite(white, art)
    sticker.putalpha(shape)
    return sticker


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("drawing")
    p.add_argument("output")
    p.add_argument("--border", type=int, default=24, help="white border, px (0 for none)")
    p.add_argument("--tolerance", type=int, default=40, help="background removal tolerance")
    a = p.parse_args()
    die_cut(Image.open(a.drawing), a.border, a.tolerance).save(a.output, quality=88)
