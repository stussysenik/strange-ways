"""
Downscale the shop's raster assets to what a page actually displays.

The client's CDN serves the product shots at their upload size -- one of the
three tees is a 7.3 MB PNG. Nothing on this site renders an image wider than
960 CSS px, so anything above 2x that is bytes the visitor pays for and cannot
see.

Rewrites in place to .webp at quality 80, prints before/after per file. Run once
after adding an asset; the results are committed, so this is not a build step.
"""

from pathlib import Path

from PIL import Image

BRAND = Path(__file__).resolve().parent.parent / "static" / "brand"
MAX_EDGE = 1600  # 2x the widest display box, and no more
QUALITY = 80

TARGETS = ["tee-mascot.png", "tee-ringer.png", "tee-blast.jpg", "mark-plate.png", "grunge.jpg"]


def main() -> None:
    saved = 0
    for name in TARGETS:
        src = BRAND / name
        if not src.exists():
            print(f"skip {name}: absent")
            continue

        before = src.stat().st_size
        image = Image.open(src)
        image.thumbnail((MAX_EDGE, MAX_EDGE), Image.LANCZOS)

        out = src.with_suffix(".webp")
        # Keep alpha where the source had it; the tees are cut out on transparent.
        image.save(out, "WEBP", quality=QUALITY, method=6)
        after = out.stat().st_size
        src.unlink()
        saved += before - after

        print(f"{name:20} {before / 1024:8.0f} KB -> {out.name:20} {after / 1024:7.0f} KB  {image.size}")

    print(f"{'total saved':20} {saved / 1024 / 1024:8.2f} MB")


if __name__ == "__main__":
    main()
