# Task 03 — Grid cell helpers

**Status:** pending · **Depends on:** Task 02 (`shared/constants.ts`)

## Goal
Implement `src/game/grid.ts` — pure constants and cell-id helpers. No I/O, no state.

## Requirements (PLAN.md §3, §10 step 3; AGENTS.md folder map)
- Re-export / derive grid labels from `shared/constants.ts` (rows 1–3, columns A–H) — do not duplicate magic strings.
- Cell id helpers: parse and validate a cell id in the format `<column><row>` (e.g. `C2`); reject anything else (bad column letter, bad row number, wrong length/format).
- Any left/right zone labeling is **display only** — it must not affect game logic or validation rules. Do not invent scoring/effects from the samples' decorative "+1" markers.
- Pure module: no imports of Node APIs, no I/O, erasable syntax only; relative import of `shared/constants.ts` includes the explicit extension (e.g. `../../shared/constants.ts`).

## Verify
- [ ] Unit tests written: `src/game/grid.test.ts` — >90% coverage required (see root AGENTS.md §Unit testing)
- [ ] `npm run test` passes and `npm run test:coverage` shows >90% coverage for the module
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] Sanity check: a quick Node one-liner importing the module confirms valid ids parse and invalid ones are rejected (e.g. `C2` ok, `I9` / `C4` / `x1` rejected) — or report that you could not run it

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 04.
