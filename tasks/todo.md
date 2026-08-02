# Ledger

One ledger for this project. Checkboxes are the only record of progress; counts
are derived by reading them, never written down.

Horizon: **long-term build** — a redesign behind a spec, days not hours.

---

## Wave 1 — the artifact

- [x] Capture the client's content verbatim → `DOCS/CONTENT.md`
- [x] Capture the brand palette from the live pages, not from taste
- [x] Pull the brand assets: wordmark, reel, poster, grunge, three tees
- [x] Stack: SvelteKit + `adapter-static` + UnoCSS, Tauri 2 for native
- [x] Token scale → `src/lib/tokens.json`, generated to CSS by `scripts/tokens.mjs`
- [x] Two modes, CRT and PRESS, as one attribute on `<html>`
- [x] Trace the wordmark raster to vector — `scripts/trace-mark.py`, IoU 0.919
- [x] The mark draws itself: hand-typed CSS on `pathLength="1"`, no JS
- [x] VHS shader: one fragment pass, one draw call, `requestVideoFrameCallback`
- [x] Chrome: 40px toolbar, 24px status bar, route registry as the only nav source
- [x] Ten routes, each a real directory (`build/calendar/index.html`)
- [x] Live open/closed value against Greensboro's clock, not the visitor's
- [x] The magnetic grid, visible on ` — 12 columns, 24px baseline
- [x] Shrink the rasters: 10.17 MB saved, all to WebP
- [x] Gates: route, chrome, clock, mark, weight, face — `verify.sh`
- [x] Tauri shell configured for macOS, iOS, Android, Windows

## Wave 2 — open

- [ ] **REVIEW** — owner judges the face in both modes. No gate can do this.
- [ ] Reel weight: 17.7 MB MP4 is the whole page budget. Re-encode to
      ~2 MB H.264 at 960px, plus an HEVC/AV1 alt for Safari.
- [ ] Contrast: measure both modes against WCAG AA. Currently unmeasured, and
      `--ink-faint` on `--paper` is the suspect pair.
- [ ] The `/transmissions` form posts nowhere. Needs the shop's SMS provider
      endpoint — one attribute, blocked on a credential.
- [ ] `/shop` product names are descriptive, not the shop's own. Blocked on
      the client.
- [ ] Build the native shells once and record the artifact sizes.
- [ ] Sitemap and `robots.txt` — currently the scaffold default.
- [ ] Open Graph image per route, generated from the mark.

## Parked — needs the owner

| Sitting | Item |
|---|---|
| REVIEW | The face, both modes, on a real display |
| DECIDE | Keep `We can't wait to meet you` as a display line, or cut it |
| DECIDE | The About typo fix (`We intend specialize` → `We specialize`) |
| DECIDE | Whether `/shop` links out to Big Cartel or grows a real catalogue |
| CLIENT | Product names, event feed, SMS endpoint, Instagram handle for Strange Ways itself |

---

## Review

### What was built

Ten prerendered routes, one shell, one shader, two modes. 150 KB of client
JavaScript, 21 KB of CSS, 66 KB for the heaviest page's HTML. No request leaves
the origin.

### Measurements on the record

| Claim | Number | Where |
|---|---|---|
| Routes as directories | 10 / 10 | `verify.sh` route gate |
| Nav markup identical across pages | 1 shape hash | chrome gate |
| Open/closed correct | 168 / 168 hours | clock gate |
| Traced mark against client raster | IoU 0.9185 | mark gate |
| Client JS | 150 KB of a 175 KB budget | weight gate |
| Layout values off the 4px scale | 0 | face gate |
| External asset requests | 0 | face gate |
| Raster weight removed | 10.17 MB | `scripts/shrink.py` |

### What the gates do not prove

The look. Every gate above is structural. Whether this reads as a tool held
beside Linear or as a web page held beside a template is the owner's call, made
by looking at it — see `DOCS/FACTORY.md`, *no visual gate is self-certified*.

Also unproven: colour contrast in either mode, the shader's cost on an
integrated GPU, and whether the traced mark's 8% IoU shortfall is visible at
display size or is entirely sub-pixel edge.

### Two gates were defective before they were green

The chrome gate first failed because it demanded byte-identical nav markup
across pages — but the nav marks the current page, so differing markup was the
nav working. Fixed to normalise the marker away and separately require that the
marker exists.

The label gate first passed while finding zero icons, which proved nothing. Its
regex could not span the emitted HTML's newlines. Fixed to fail on a zero count.

Both were fixed before the surface, per `CLAUDE.md`.
