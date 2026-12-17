"""Generate neutral, temporary placeholder images for Fabwoven Phase 1.

Run from the project root:  python3 scripts/generate-placeholders.py
Output: public/images/placeholders/*.webp

Replace these files (same names) with real photographs, or change the paths in
src/content/site.ts. Nothing else needs to change.
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "images", "placeholders")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def hex_rgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i : i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


def weave(w, h, base, cell=16):
    """Basket-weave texture in one base colour."""
    y, x = np.mgrid[0:h, 0:w]
    cx, cy = (x % cell) / cell, (y % cell) / cell
    par = ((x // cell) + (y // cell)) % 2
    shade = np.where(par == 0, 0.72 + 0.28 * np.sin(np.pi * cy), 0.72 + 0.28 * np.sin(np.pi * cx))
    img = base[None, None, :] * shade[:, :, None]
    img += rng.normal(0, 3.2, (h, w, 1))
    # soft light from top-left + vignette
    gx = np.linspace(-1, 1, w)[None, :]
    gy = np.linspace(-1, 1, h)[:, None]
    light = 1.06 - 0.16 * (gx * 0.6 + gy * 0.8)
    vig = 1 - 0.22 * np.clip(gx**2 + gy**2, 0, 2)
    img *= (light * vig)[:, :, None]
    return np.clip(img, 0, 255).astype(np.uint8)


def silhouette(kind, w, h):
    m = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(m)
    cx, cy = w // 2, int(h * 0.55)
    u = min(w, h)
    if kind == "handbag":
        bw, bh = int(u * 0.62), int(u * 0.42)
        d.rounded_rectangle([cx - bw // 2, cy - bh // 4, cx + bw // 2, cy + bh], radius=int(u * 0.05), fill=255)
        d.arc([cx - bw // 3, cy - bh // 4 - int(u * 0.30), cx + bw // 3, cy - bh // 4 + int(u * 0.20)], 180, 360, fill=255, width=int(u * 0.03))
    elif kind == "gift":
        bw, bh = int(u * 0.50), int(u * 0.62)
        d.polygon([(cx - bw // 2, cy - bh // 3), (cx + bw // 2, cy - bh // 3), (cx + int(bw * 0.58), cy + bh // 1.6), (cx - int(bw * 0.58), cy + bh // 1.6)], fill=255)
        d.arc([cx - bw // 4, cy - bh // 3 - int(u * 0.22), cx + bw // 4, cy - bh // 3 + int(u * 0.1)], 180, 360, fill=255, width=int(u * 0.02))
    elif kind == "carrier":
        bw, bh = int(u * 0.30), int(u * 0.66)
        d.rounded_rectangle([cx - bw // 2, cy - bh // 5, cx + bw // 2, cy + bh // 1.6], radius=int(u * 0.04), fill=255)
        d.rounded_rectangle([cx - bw // 6, cy - bh // 2, cx + bw // 6, cy - bh // 5 + 6], radius=int(u * 0.02), fill=255)
    elif kind == "organizer":
        bw, bh = int(u * 0.58), int(u * 0.44)
        d.rounded_rectangle([cx - bw // 2, cy - bh // 2, cx + bw // 2, cy + bh // 2], radius=int(u * 0.03), fill=255)
        for i in range(5):  # air vents
            yy = cy - bh // 3 + i * int(bh * 0.17)
            d.rounded_rectangle([cx - bw // 3, yy, cx + bw // 3, yy + 6], radius=3, fill=0)
    elif kind == "sling":
        bw, bh = int(u * 0.30), int(u * 0.50)
        d.rounded_rectangle([cx - bw // 2, cy - bh // 3, cx + bw // 2, cy + bh // 1.5], radius=int(u * 0.05), fill=255)
        d.arc([cx - int(u * 0.40), cy - int(u * 0.55), cx + int(u * 0.40), cy + int(u * 0.1)], 200, 340, fill=255, width=int(u * 0.02))
    elif kind == "pouch":
        bw, bh = int(u * 0.58), int(u * 0.34)
        d.rounded_rectangle([cx - bw // 2, cy - bh // 2, cx + bw // 2, cy + bh // 2], radius=int(u * 0.08), fill=255)
        d.rectangle([cx - bw // 2 + 18, cy - bh // 2 + int(bh * 0.18), cx + bw // 2 - 18, cy - bh // 2 + int(bh * 0.18) + 4], fill=0)
    return m


def make(name, size, base, kind=None, tag=True):
    w, h = size
    arr = weave(w, h, hex_rgb(base))
    img = Image.fromarray(arr, "RGB")
    if kind:
        m = silhouette(kind, w, h)
        shadow = m.filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * 0.55))
        dark = Image.new("RGB", (w, h), (10, 20, 14))
        img.paste(dark, (14, 22), shadow)
        light = Image.new("RGB", (w, h), (255, 255, 255))
        img.paste(light, (0, 0), m.point(lambda v: int(v * 0.20)))
        edge = m.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.GaussianBlur(1)).point(lambda v: int(min(255, v * 1.4)))
        img.paste(light, (0, 0), edge.point(lambda v: int(v * 0.35)))
    if tag:
        d = ImageDraw.Draw(img)
        try:
            f = ImageFont.load_default(size=max(14, w // 60))
        except TypeError:
            f = ImageFont.load_default()
        d.text((24, h - 24 - max(14, w // 60)), "TEMPORARY IMAGE", fill=(255, 255, 255), font=f)
    img.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=78, method=6)
    print("wrote", name)


P = (1100, 1400)  # portrait
L = (1600, 1000)  # landscape

make("cat-handbags", P, "#2B4A3A", "handbag")
make("cat-gifting", P, "#8A6B49", "gift")
make("cat-carriers", P, "#C9B995", "carrier")
make("cat-organizers", P, "#4F6B4A", "organizer")
make("cat-slings", P, "#B79F78", "sling")
make("cat-pouches", P, "#6B5238", "pouch")

make("featured-1", P, "#355A45", "handbag")
make("featured-2", P, "#CDBE9B", "gift")
make("featured-3", P, "#7A5C3E", "carrier")
make("featured-4", P, "#5F7F55", "organizer")

make("intro", (1200, 1500), "#D9CCB1")
make("innovation-1", L, "#B9AA86")
make("innovation-2", L, "#2B4A3A", "organizer")
make("innovation-3", L, "#8A6B49")
make("sustainability", (2000, 1200), "#1E3B2F", tag=False)
make("og", (1200, 630), "#1E3B2F", tag=False)
