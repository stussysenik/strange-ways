"""
static/brand/wordmark.png -> src/lib/mark.ts

The client's wordmark ships as a 820x360 PNG. A raster mark cannot be drawn on
by stroke-dashoffset, cannot be recoloured per mode, and blurs on a Retina
display at display sizes. This traces the alpha channel to closed vector
contours so the mark becomes paths.

Method, in three steps and no dependencies beyond Pillow:

  1. threshold the alpha channel to a binary mask, padded by one pixel so a
     shape touching the edge still has an outside;
  2. Moore-neighbourhood boundary following per connected component, which
     yields one closed contour per outline, outer and inner (counters) alike;
  3. Ramer-Douglas-Peucker simplification at a tolerance in source pixels.

Winding is not computed. The output uses fill-rule="evenodd", under which a
contour inside another contour punches a hole regardless of direction -- which
is exactly the letterform case (the bowl of an 'a', the keyline around the 'S').

Run: python3 scripts/trace-mark.py [threshold] [tolerance]
"""

import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "static" / "brand" / "wordmark.png"
OUT = ROOT / "src" / "lib" / "mark.ts"

THRESHOLD = int(sys.argv[1]) if len(sys.argv) > 1 else 128
TOLERANCE = float(sys.argv[2]) if len(sys.argv) > 2 else 0.5
MIN_AREA = 12.0  # drop specks: JPEG-adjacent fringe pixels, not letterforms

# Moore neighbourhood, clockwise from due east.
NEIGHBOURS = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]


def load_mask(path: Path, threshold: int) -> tuple[list[list[int]], int, int]:
    """Alpha above threshold is ink. One pixel of padding on every side."""
    image = Image.open(path).convert("RGBA")
    alpha = image.split()[-1]
    w, h = image.size
    px = alpha.load()
    mask = [[0] * (w + 2) for _ in range(h + 2)]
    for y in range(h):
        row = mask[y + 1]
        for x in range(w):
            if px[x, y] >= threshold:
                row[x + 1] = 1
    return mask, w + 2, h + 2


def trace(mask, w, h):
    """One closed contour per boundary, outer and inner both."""
    seen = [[False] * w for _ in range(h)]
    contours = []

    def ink(x, y):
        return 0 <= x < w and 0 <= y < h and mask[y][x] == 1

    for y in range(1, h - 1):
        for x in range(1, w - 1):
            # A boundary pixel with an unvisited edge to its west.
            if not ink(x, y) or seen[y][x]:
                continue
            if ink(x - 1, y) and ink(x + 1, y) and ink(x, y - 1) and ink(x, y + 1):
                continue

            contour = []
            start = (x, y)
            current = start
            # Enter from the west, so the first probe sweeps the outside.
            backtrack = 4
            steps = 0
            limit = w * h * 4

            while steps < limit:
                seen[current[1]][current[0]] = True
                contour.append(current)
                found = False
                for turn in range(1, 9):
                    idx = (backtrack + turn) % 8
                    dx, dy = NEIGHBOURS[idx]
                    probe = (current[0] + dx, current[1] + dy)
                    if ink(*probe):
                        # The new backtrack points from probe back at current.
                        backtrack = (idx + 4) % 8
                        current = probe
                        found = True
                        break
                if not found:
                    break  # isolated pixel
                steps += 1
                if current == start and len(contour) > 2:
                    break

            if len(contour) > 6:
                contours.append(contour)
    return contours


def area(points) -> float:
    """Shoelace, unsigned. Used only to drop specks."""
    total = 0.0
    for i in range(len(points)):
        x0, y0 = points[i]
        x1, y1 = points[(i + 1) % len(points)]
        total += x0 * y1 - x1 * y0
    return abs(total) / 2.0


def rdp(points, tolerance):
    """Ramer-Douglas-Peucker, iterative so a 20k-point contour cannot blow the stack."""
    if len(points) < 3:
        return points
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]

    while stack:
        first, last = stack.pop()
        if last <= first + 1:
            continue
        ax, ay = points[first]
        bx, by = points[last]
        dx, dy = bx - ax, by - ay
        norm = (dx * dx + dy * dy) ** 0.5
        worst, worst_i = 0.0, first

        for i in range(first + 1, last):
            px, py = points[i]
            if norm == 0:
                d = ((px - ax) ** 2 + (py - ay) ** 2) ** 0.5
            else:
                d = abs(dy * px - dx * py + bx * ay - by * ax) / norm
            if d > worst:
                worst, worst_i = d, i

        if worst > tolerance:
            keep[worst_i] = True
            stack.append((first, worst_i))
            stack.append((worst_i, last))

    return [p for p, k in zip(points, keep) if k]


def to_path(points, ox, oy) -> str:
    head = f"M{points[0][0] - ox} {points[0][1] - oy}"
    rest = "".join(f"L{x - ox} {y - oy}" for x, y in points[1:])
    return head + rest + "Z"


def main() -> None:
    mask, w, h = load_mask(SRC, THRESHOLD)
    contours = trace(mask, w, h)
    kept = [c for c in contours if area(c) >= MIN_AREA]
    simplified = [rdp(c, TOLERANCE) for c in kept]
    simplified = [c for c in simplified if len(c) >= 3]

    # Back out the one-pixel pad; the viewBox is the original raster's box.
    d = "".join(to_path(c, 1, 1) for c in simplified)
    points = sum(len(c) for c in simplified)

    module = (
        "// GENERATED from static/brand/wordmark.png by scripts/trace-mark.py "
        "— do not edit.\n"
        "//\n"
        f"// {len(simplified)} contours, {points} points, "
        f"RDP tolerance {TOLERANCE}px, alpha threshold {THRESHOLD}.\n"
        "// Winding is not computed; the mark renders under fill-rule evenodd.\n"
        "\n"
        "export const MARK = {\n"
        f"\twidth: {w - 2},\n"
        f"\theight: {h - 2},\n"
        f"\tcontours: {len(simplified)},\n"
        f'\td: "{d}"\n'
        "} as const;\n"
    )
    OUT.write_text(module, encoding="utf-8")

    print(
        f"mark.ts  {len(simplified)} contours  {points} points  "
        f"{len(module)} bytes  (from {sum(len(c) for c in kept)} traced)"
    )


if __name__ == "__main__":
    main()
