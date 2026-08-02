# The Factory

How the Strange Ways site is built. Read this to operate the system, audit it, or pick it
up cold.

`~/CLAUDE.md` is the law — what must be true. This file is the mechanism — how the law is
executed and how to verify it was. Where the two disagree, `CLAUDE.md` wins and this file
is the bug.

## The one-paragraph version

The site is a **static artifact built from one shell and nine bodies**. Every route is a
real directory with an `index.html`, so `strangewayscomics.com/calendar` is a URL and not
a fragment. Chrome — header, nav, footer, mode switch, the shader — is typed exactly once
in `src/shell.html` and injected at build. Styling is UnoCSS compiled ahead of time to a
single stylesheet; the browser downloads CSS, never a CSS engine. The one piece of
runtime JavaScript is a WebGL pass that samples the shop's own video into a texture. Each
pass writes its result to `tasks/state.json` before it ends, so the next pass resumes from
files alone.

## The records

| Record | Answers | Written by |
|---|---|---|
| `DOCS/FACTORY.md` | How the thing is built | this file |
| `DOCS/CONTENT.md` | What the client's words actually are | scholar, from the live site |
| `DOCS/DECISIONS.md` | Who decided what, when, at what confidence | any role; **only the user** promotes to `agreed` |
| `tasks/state.json` | Where the build stands right now | every pass |
| `tasks/todo.md` | The checkbox ledger — the only record of progress | every pass |
| `tasks/lessons.md` | What a correction taught | after any user correction |

There is no second ledger. `tasks/todo.md` is it.

## The pipeline

```
src/tokens.json ──> ds/tokens.css      (custom properties, both modes)
src/uno.config.mjs ─┐
src/shell.html ─────┼─> build.mjs ──> dist/<route>/index.html
src/pages/*.html ───┘                 dist/assets/uno.css
src/gl/*.glsl ──────────────────────> inlined into dist/assets/strange.js
```

One command: `npm run build`. One server: `npm run serve`. No framework, no bundler, no
hydration, no client router.

### Why a build step at all, given "vanilla"

Vanilla is about what the **browser** receives, not about what the author types. The
browser receives hand-typed HTML, one compiled stylesheet, and one small script. The
build exists so the header is typed once instead of ten times — see **Update In Place**.
Deleting the build would mean ten copies of the nav, and ten copies of a fact is the most
expensive line in the diff.

## Gates

A gate is a script that exits non-zero, not a sentence that says "done".

| Gate | Proves | Script |
|---|---|---|
| Route gate | every route in the registry emits `dist/<route>/index.html` | `verify.sh` |
| Chrome gate | the nav markup is byte-identical across all routes | `verify.sh` |
| Grid gate | every spacing/size value in the CSS is on the 4px scale | `ds/verify_ds.sh` |
| Vocabulary gate | no second-person pronoun, no roadmap word, in chrome strings | `ds/verify_ds.sh` |
| Weight gate | compiled CSS + JS under budget, no external font/CDN request | `verify.sh` |
| Label gate | every icon in the chrome carries a text label | `ds/verify_ds.sh` |

**Gates print what they did not prove.** The route gate proves a file exists at a path; it
does not prove the page reads well. **No visual gate is self-certified** — the face is
judged by the owner looking at it. An agent builds the surface, serves it, and stops.

## Standing bars

- **Held beside Linear, Framer, and Criterion's site**, not beside other comic-shop sites.
- **Monochrome carries the interface.** The mark is white-on-black line art; the palette
  inherits that. Colour appears only where state changes.
- **Every character is hand-typed.** No lorem, no placeholder, no generated copy standing
  in for the client's voice. Where the client's own words exist they are used verbatim and
  recorded in `DOCS/CONTENT.md`; where they do not, the absence is a row in `tasks/todo.md`.
- **GPU-bound, not CPU-bound.** The motion budget is one shader pass and CSS transforms.
  Anything animating a layout property is a defect.
- **Pick-up-and-play.** First meaningful action needs no instruction. Both modes are
  reachable from the surface and the choice survives a reload.

## Failure modes this system is built against

| Failure | The mechanism that prevents it |
|---|---|
| Ten copies of the nav drifting apart | One `src/shell.html`; chrome gate diffs the emitted markup |
| A route that exists in the nav and 404s | Route registry is one array; nav and pages are both renderings of it |
| Off-grid padding creeping in | Grid gate greps the compiled CSS for values off the 4px scale |
| Chrome that explains itself in prose | Vocabulary gate fails on second person and roadmap words |
| A shader that pins the CPU | Single fullscreen quad, one draw call, `prefers-reduced-motion` short-circuits the loop |
| An agent asserting the face looks right | No visual gate is self-certifiable |
| Work lost when a session ends | Every pass writes `tasks/state.json` before it ends |
