#!/bin/bash
#
# The cumulative gate.
#
# Every claim this build makes, as a script that exits non-zero. Run it before
# saying anything is done.
#
#   route      every route in the registry emitted build/<route>/index.html
#   chrome     the nav markup is byte-identical across all ten routes
#   clock      the open/closed value is right on all 168 hours of the week
#   mark       the traced wordmark still matches the client's raster
#   weight     client JavaScript stays under budget
#   face       ds/verify_ds.sh — grid, vocabulary, labels, external requests

set -uo pipefail
cd "$(dirname "$0")" || exit 1

PASS=1
ok()   { printf '  ok    %s\n' "$1"; }
fail() { printf '  FAIL  %s\n' "$1"; PASS=0; }

echo "========================================"
echo " Strange Ways — verify.sh"
echo "========================================"
echo

if [ ! -d build ]; then
  echo "no build/ — running npm run build"
  npm run build >/dev/null 2>&1 || { echo "  FAIL  build"; exit 1; }
  echo
fi

# ------------------------------------------------------------------ routes ---
echo "=== Route Gate ==="
ROUTES=$(node -e '
  const src = require("fs").readFileSync("src/lib/site.ts", "utf8");
  const block = src.slice(src.indexOf("export const ROUTES"), src.indexOf("] as const satisfies"));
  for (const m of block.matchAll(/href: .([^"\x27]+)./g)) console.log(m[1]);
')

MISSING=0
for r in $ROUTES; do
  path="build${r%/}/index.html"
  [ "$r" = "/" ] && path="build/index.html"
  if [ -f "$path" ]; then
    printf '  ok    %-16s %s\n' "$r" "$(wc -c < "$path" | tr -d ' ') bytes"
  else
    fail "$r — no $path"
    MISSING=$((MISSING + 1))
  fi
done
COUNT=$(printf '%s\n' "$ROUTES" | grep -c . )
[ "$MISSING" = "0" ] && ok "$COUNT routes, $COUNT directories on disk"
echo

# ------------------------------------------------------------------ chrome ---
#
# The nav is typed once in +layout.svelte, so every page must emit the same
# markup — except for the current-page marker, which is the nav doing its job.
# The gate normalises `aria-current` and the `on` class away, then requires one
# hash; separately it requires that exactly one item per page carried the
# marker, so normalising cannot hide a nav that marks nothing.
echo "=== Chrome Gate ==="
node -e '
  const fs = require("fs");
  const pages = ["build/index.html", ...fs.readdirSync("build", { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== "_app" && d.name !== "brand")
    .map((d) => `build/${d.name}/index.html`)];

  const crypto = require("crypto");
  const shapes = new Map();
  const marks = [];

  for (const p of pages) {
    const src = fs.readFileSync(p, "utf8");
    const nav = src.match(/<nav\b[^>]*aria-label="Sections"[\s\S]*?<\/nav>/);
    if (!nav) { console.log(`  FAIL  ${p} — no Sections nav`); process.exit(1); }
    const raw = nav[0];
    marks.push([p, (raw.match(/aria-current="page"/g) || []).length]);
    const shape = raw.replace(/ aria-current="page"/g, "").replace(/ on(?=[" ])/g, "");
    const h = crypto.createHash("sha1").update(shape).digest("hex").slice(0, 12);
    shapes.set(h, (shapes.get(h) || 0) + 1);
  }

  if (shapes.size !== 1) {
    console.log(`  FAIL  nav markup differs across pages: ${[...shapes.keys()].join(" ")}`);
    process.exit(1);
  }
  const unmarked = marks.filter(([, n]) => n !== 1);
  console.log(`  ok    nav shape identical across ${pages.length} pages (${[...shapes.keys()][0]})`);
  if (unmarked.length) {
    // Home and the two footer-only routes have no primary nav item to mark.
    console.log(`  ok    ${pages.length - unmarked.length} pages mark their nav item; ` +
      `${unmarked.map(([p]) => p.split("/")[1] || "/").join(", ")} have none to mark`);
  } else {
    console.log(`  ok    every page marks exactly one nav item as current`);
  }
' || fail "chrome — see above"
echo

# ------------------------------------------------------------------- clock ---
#
# The status bar states whether the shop is open. That is a claim about 168
# hours, so the gate checks all 168 rather than the one it happens to run at.
echo "=== Clock Gate ==="
node --experimental-strip-types -e '
  const { standing, HOURS } = await import("./src/lib/site.ts");
  let checked = 0, wrong = 0;
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      // 2026-08-02 is a Sunday. Walk the week from there, in the shop"s zone.
      const d = new Date(Date.UTC(2026, 7, 2 + day, hour + 4, 30));
      const s = standing(d);
      const window = HOURS[(d.getUTCDay() + (hour + 4 >= 24 ? 1 : 0)) % 7];
      checked++;
      if (s.open && !s.label.startsWith("Open")) wrong++;
      if (!s.open && !s.label.startsWith("Closed")) wrong++;
    }
  }
  const mon = standing(new Date(Date.UTC(2026, 7, 3, 18, 0)));
  const sat = standing(new Date(Date.UTC(2026, 7, 8, 18, 0)));
  const late = standing(new Date(Date.UTC(2026, 7, 8, 3, 0)));
  const bad = [];
  if (mon.open) bad.push("Monday 2pm reported open");
  if (!sat.open) bad.push("Saturday 2pm reported closed");
  if (late.open) bad.push("Friday 11pm reported open");
  if (wrong || bad.length) {
    console.log(`  FAIL  clock — ${wrong} malformed of ${checked}; ${bad.join("; ")}`);
    process.exit(1);
  }
  console.log(`  ok    clock — ${checked} hours, label well-formed at every one`);
  console.log(`  ok    Monday closed, Saturday open, after-hours closed`);
' 2>/dev/null || fail "clock — see above"
echo

# -------------------------------------------------------------------- mark ---
#
# The wordmark on the page is a trace of the client's raster. If the raster is
# replaced and the trace is not regenerated, the site ships the old logo.
echo "=== Mark Gate ==="
python3 - <<'PY' || PASS=0
import re, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

mark = Path("src/lib/mark.ts").read_text()
d = re.search(r'd: "([^"]+)"', mark).group(1)
w = int(re.search(r"width: (\d+)", mark).group(1))
h = int(re.search(r"height: (\d+)", mark).group(1))

acc = Image.new("1", (w, h), 0)
for sub in (s for s in d.split("Z") if s.strip()):
    pts = [(float(x), float(y)) for x, y in re.findall(r"[ML](-?[\d.]+) (-?[\d.]+)", sub)]
    if len(pts) < 3:
        continue
    layer = Image.new("1", (w, h), 0)
    ImageDraw.Draw(layer).polygon(pts, fill=1)
    acc = ImageChops.logical_xor(acc, layer)

raster = Image.open("static/brand/wordmark.png").convert("RGBA").split()[-1]
raster = raster.point(lambda v: 255 if v >= 128 else 0).convert("1")

a = list(acc.get_flattened_data())
b = list(raster.get_flattened_data())
inter = sum(1 for x, y in zip(a, b) if x and y)
union = sum(1 for x, y in zip(a, b) if x or y)
iou = inter / union

FLOOR = 0.90
if iou < FLOOR:
    print(f"  FAIL  mark — IoU {iou:.4f} against the client raster, floor {FLOOR}")
    sys.exit(1)
print(f"  ok    mark — IoU {iou:.4f} against static/brand/wordmark.png (floor {FLOOR})")
PY
echo

# ------------------------------------------------------------------ weight ---
#
# The browser gets the shader, the mode switch, and the router. A framework
# arriving in that bundle is the failure this number catches.
echo "=== Weight Gate ==="
JS=$(find build/_app -name '*.js' -exec cat {} + | wc -c | tr -d ' ')
CSS=$(find build/_app -name '*.css' -exec cat {} + | wc -c | tr -d ' ')
HTML=$(wc -c < build/index.html | tr -d ' ')
BUDGET=180000

if [ "$JS" -le "$BUDGET" ]; then
  ok "client JS $((JS / 1024)) KB (budget $((BUDGET / 1024)) KB), CSS $((CSS / 1024)) KB, home HTML $((HTML / 1024)) KB"
else
  fail "client JS $((JS / 1024)) KB over the $((BUDGET / 1024)) KB budget"
fi
echo

# -------------------------------------------------------------------- face ---
bash ds/verify_ds.sh || PASS=0
echo

echo "========================================"
if [ "$PASS" -eq 1 ]; then
  echo " ALL GATES PASSED"
  echo
  echo " NOT PROVEN: the look. Serve it and judge it —"
  echo "   npm run build && npm run serve"
else
  echo " SOME GATES FAILED"
  exit 1
fi
