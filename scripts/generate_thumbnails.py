#!/usr/bin/env python3
"""Generate lightweight WebP thumbnails for recipe cards.

The originals in public/images remain untouched and are used on detail pages.
Requires Pillow only when regenerating thumbnails; the website build has no
Python dependency because the generated files are committed to the repository.
"""

from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "images"
TARGET = ROOT / "public" / "thumbs"
MAX_EDGE = 720
QUALITY = 78


def main():
    TARGET.mkdir(parents=True, exist_ok=True)
    source_files = sorted(SOURCE.glob("*.jpg"))
    original_bytes = 0
    thumbnail_bytes = 0

    for source_path in source_files:
        target_path = TARGET / f"{source_path.stem}.webp"
        with Image.open(source_path) as source_image:
            image = ImageOps.exif_transpose(source_image).convert("RGB")
            image.thumbnail((MAX_EDGE, MAX_EDGE), Image.Resampling.LANCZOS)
            image.save(target_path, "WEBP", quality=QUALITY, method=6)
        original_bytes += source_path.stat().st_size
        thumbnail_bytes += target_path.stat().st_size

    expected = {f"{path.stem}.webp" for path in source_files}
    for stale_path in TARGET.glob("*.webp"):
        if stale_path.name not in expected:
            stale_path.unlink()

    reduction = (1 - thumbnail_bytes / original_bytes) * 100 if original_bytes else 0
    print(f"Generated {len(source_files)} thumbnails")
    print(f"Originals: {original_bytes / 1024 / 1024:.2f} MiB")
    print(f"Thumbnails: {thumbnail_bytes / 1024 / 1024:.2f} MiB")
    print(f"Reduction: {reduction:.1f}%")


if __name__ == "__main__":
    main()
