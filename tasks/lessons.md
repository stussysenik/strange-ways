# Lessons

Written after a correction. Each entry is a rule that prevents the same mistake,
not a description of what happened.

---

## 2026-08-02 — Four scaffolds for one site

**What happened.** The stack changed four times inside ten minutes: hand-rolled
Node composer → SvelteKit → Astro → SvelteKit + Tauri. Each change was a full
`rm -rf` and re-scaffold. Three of the four scaffolds were thrown away.

**The mistake.** Treating each of the owner's mid-turn messages as a decision to
execute rather than as a constraint to collect. "nativesvelte" is not a package;
"astro kind of SSG feel" and "cross-platform first" are properties, not stacks.
Executing on each message in turn produced motion instead of progress.

**The rule.** When a stack signal arrives mid-build, do not re-scaffold. Collect
the constraint, restate the full set in one line, name the one stack that
satisfies all of them, and say the stack is closed. Re-scaffolding is a one-way
door on the previous ten minutes; naming the constraint set is not.

**The tell.** A second `rm -rf` of a scaffold in one session. There is no third.

---

## 2026-08-02 — A gate that counts zero is not a gate

**What happened.** The label gate printed `ok — 0 icons, all labelled`. It had
found no icons at all, because its regex could not span the emitted HTML's
newlines. It was green and it proved nothing.

**The rule.** Every gate that counts must fail on zero. A check whose population
is empty has not passed — it has not run. State the population in the pass line
so an empty one is visible: `95 icons across 10 pages`, never `all labelled`.

**Related.** The chrome gate failed for the opposite reason — it asserted
byte-identical nav markup across pages when the nav's job is to mark the current
page. The failure was in the claim, not the surface. Fix the gate before the
surface, always.
