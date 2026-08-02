#!/bin/bash
#
# The face gate.
#
# Four claims about the surface, each checked against the emitted artifact
# rather than the source: what shipped is what gets judged.
#
#   grid        every layout value in the compiled CSS is on the token scale
#   vocabulary  no roadmap language in a chrome string
#   labels      no icon-only control anywhere in the chrome
#   weight      no request leaves the origin
#
# Prints what it did NOT prove at the end. A green gate that implies more than
# it tested is worth less than a green gate that names its own gaps.

set -uo pipefail
cd "$(dirname "$0")/.." || exit 1

echo "=== Face Gate ==="

if [ ! -d build ]; then
  echo "  FAIL  no build/ — run npm run build first"
  exit 1
fi

python3 - <<'PY'
import json
import re
import sys
from pathlib import Path

BUILD = Path("build")
TOKENS = json.loads(Path("src/lib/tokens.json").read_text())

css = "".join(p.read_text() for p in BUILD.glob("_app/immutable/assets/*.css"))
pages = sorted(BUILD.glob("index.html")) + sorted(BUILD.glob("*/index.html"))
html = {p: p.read_text() for p in pages}

passed = True


def ok(msg):
    print(f"  ok    {msg}")


def fail(msg):
    global passed
    passed = False
    print(f"  FAIL  {msg}")


# ------------------------------------------------------------------- grid ---
#
# Pull every px value attached to a spacing or sizing property and check it
# against the scale. Legal values are: any multiple of the 4px atom, the 1px
# hairline, and the three radii. Type sizes live on the type scale and are not
# read here -- `font-size` is not in the property list.
ATOM = TOKENS["space"]["atom"]
LEGAL = {TOKENS["hairline"]["w"] if "hairline" in TOKENS else 1}
LEGAL |= set(TOKENS["radius"].values())

PROPS = r"(?:margin|padding|gap|width|height|top|right|bottom|left|inset|translate)"
offgrid = {}
for decl in re.findall(rf"{PROPS}[a-z-]*:[^;}}]*", css):
    for raw in re.findall(r"(\d+(?:\.\d+)?)px", decl):
        v = float(raw)
        if v == 0 or v in LEGAL or (v == int(v) and int(v) % ATOM == 0):
            continue
        offgrid[v] = offgrid.get(v, 0) + 1

if not offgrid:
    legal = ", ".join(str(int(v)) for v in sorted(LEGAL))
    ok(f"grid — every layout px is a multiple of {ATOM}, or one of {{{legal}}}")
else:
    worst = sorted(offgrid.items(), key=lambda kv: -kv[1])[:8]
    fail("grid — layout values off the scale: " + ", ".join(f"{v:g}px×{n}" for v, n in worst))


# --------------------------------------------------------------- vocabulary ---
#
# Chrome strings are nouns, values, or one-word commands. Roadmap language is
# the failure mode that turns chrome into copywriting. Scoped to <header> and
# <footer>; body copy is the client's own voice and is quoted verbatim.
BANNED = re.compile(
    r"\b(coming soon|not yet|yet to|roadmap|placeholder|under construction|"
    r"stay tuned|we'?ll be|we are working|in progress)\b",
    re.I,
)

chrome_regions = 0
hits = set()
for page, source in html.items():
    for region in re.findall(r"<(header|footer)\b.*?</\1>", source, re.S):
        chrome_regions += 1
        text = re.sub(r"<[^>]*>", " ", region)
        hits |= {m.lower() for m in BANNED.findall(text)}

if chrome_regions == 0:
    fail("vocabulary — no <header> or <footer> found; the check proved nothing")
elif hits:
    fail(f"vocabulary — roadmap language in chrome: {', '.join(sorted(hits))}")
else:
    ok(f"vocabulary — {chrome_regions} chrome regions, no roadmap language")


# ------------------------------------------------------------------ labels ---
#
# Every icon carries a text label. Checked positively (icons exist) and
# negatively (no control is a bare glyph). Counting zero icons is not a pass.
ICON = re.compile(r"<svg\b", re.I)
NAKED = re.compile(r"<(a|button)\b[^>]*>\s*(<svg\b.*?</svg>\s*)+</\1>", re.S | re.I)

icons = sum(len(ICON.findall(s)) for s in html.values())
naked = sum(len(NAKED.findall(s)) for s in html.values())

if icons == 0:
    fail("labels — no <svg> found in the build; the check proved nothing")
elif naked:
    fail(f"labels — {naked} icon-only control(s) with no text beside the glyph")
else:
    ok(f"labels — {icons} icons across {len(html)} pages, none standing alone in a control")


# ------------------------------------------------------------------ weight ---
#
# No request may leave the origin. A single CDN font or script makes the page's
# look depend on a third party's uptime. Outbound links the shop actually owns
# are destinations, not requests, and are allowed.
DESTINATIONS = re.compile(r"maps\.apple\.com|leagueofcomicgeeks|bigcartel|schema\.org")
external = set()
for source in html.values():
    for url in re.findall(r'(?:src|href)="(https?://[^"]+)"', source):
        if not DESTINATIONS.search(url):
            external.add(url)

if external:
    fail("weight — external asset requests: " + ", ".join(sorted(external)[:4]))
else:
    ok(f"weight — no external asset request across {len(html)} pages")


print()
print("  NOT PROVEN by this gate:")
for line in [
    "the face looks right — no visual gate is self-certifiable; the owner judges it",
    "type sizes — font-size is not read here; it lives on the type scale",
    "vocabulary is checked in <header>/<footer> only, not in body copy",
    "label pairing is proven negatively: no bare glyph, not that each label fits",
    "colour contrast in either mode — unmeasured",
]:
    print(f"  {line}")

sys.exit(0 if passed else 1)
PY
