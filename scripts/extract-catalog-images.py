#!/usr/bin/env python3
"""
Extracts the product photos from the Sirona source catalog PDF into
public/catalog/<slug>.webp: transparent 800x800 square, product trimmed,
scaled to fit inside a uniform margin and centred, so every photo has the same box.

Requires poppler-utils (pdfimages) and Pillow. Only needed when the source PDF
changes; the generated images are committed to the repository.

Usage: python3 scripts/extract-catalog-images.py <catalog.pdf> [first_page] [last_page]
The page -> slug mapping is read from src/data/catalog-products.json.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data" / "catalog-products.json"
OUT = ROOT / "public" / "catalog"
CANVAS = 800          # every output image is CANVAS x CANVAS
FILL = 0.86           # product occupies at most this share of the canvas side
BANNER = (1833, 626)  # decorative header strip repeated on every page


def list_images(pdf: str, page: int):
    out = subprocess.run(
        ["pdfimages", "-list", "-f", str(page), "-l", str(page), pdf],
        check=True, capture_output=True, text=True,
    ).stdout.splitlines()[2:]
    rows = []
    for line in out:
        c = line.split()
        rows.append({"num": int(c[1]), "type": c[2], "w": int(c[3]), "h": int(c[4])})
    return rows


def extract_page(pdf: str, page: int, tmp: Path) -> Image.Image:
    rows = list_images(pdf, page)
    photos = [r for r in rows if r["type"] == "image" and (r["w"], r["h"]) != BANNER and r["h"] > 300]
    if not photos:
        raise RuntimeError(f"page {page}: no product photo found")
    photo = max(photos, key=lambda r: r["w"] * r["h"])
    mask = next((r for r in rows if r["type"] == "smask" and r["num"] == photo["num"] + 1), None)

    prefix = tmp / f"p{page}"
    subprocess.run(["pdfimages", "-png", "-f", str(page), "-l", str(page), pdf, str(prefix)], check=True)
    # pdfimages numbers output files by the global image index within the page range (0-based, per call)
    first_num = rows[0]["num"]
    rgb = Image.open(f"{prefix}-{photo['num'] - first_num:03d}.png").convert("RGB")
    if mask:
        alpha = Image.open(f"{prefix}-{mask['num'] - first_num:03d}.png").convert("L")
        rgb.putalpha(alpha.resize(rgb.size))
    else:
        rgb = rgb.convert("RGBA")
    bbox = rgb.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    if bbox:
        rgb = rgb.crop(bbox)
    target = int(CANVAS * FILL)
    scale = target / max(rgb.size)
    rgb = rgb.resize((max(1, round(rgb.width * scale)), max(1, round(rgb.height * scale))), Image.LANCZOS)
    canvas = Image.new("RGBA", (CANVAS, CANVAS), (255, 255, 255, 0))
    canvas.paste(rgb, ((CANVAS - rgb.width) // 2, (CANVAS - rgb.height) // 2), rgb)
    return canvas


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    pdf = sys.argv[1]
    products = json.loads(DATA.read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        for p in products:
            img = extract_page(pdf, p["sourcePage"], tmp)
            img.save(OUT / f"{p['slug']}.webp", "WEBP", quality=82, method=6)
            print(f"page {p['sourcePage']:>2} -> public/catalog/{p['slug']}.webp {img.size}")


if __name__ == "__main__":
    main()
