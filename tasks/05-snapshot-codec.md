# Task 05 — Import/export snapshot encode/decode + validation

**Status:** pending · **Depends on:** Task 04 (`src/game/state.ts` types)

## Goal
Implement `src/import-export/snapshot.ts` — base64 encode/decode of the full game state plus schema validation. Pure module, no I/O.

## Requirements (PLAN.md §8; AGENTS.md folder map)
- **Export** (anyone can copy it out): serialize the full state JSON — characters incl. images, keg position, currentTurn, bounded log tail (up to 100 entries) — → UTF-8 → base64. The session key is deliberately EXCLUDED (export creates a new session from the old; the new session starts with its own host identity).
- **Import** (host only): decode base64 → valid JSON; validate schema and reject anything else with a clear error message:
  - `version` must be supported
  - every character's cell and team must be valid
  - image data URLs must match the expected format (`data:image/*`)
  - currentTurn must be `red | blue | null`
  - log entries must have a known kind and bounded length
- On failure, return an error — do NOT mutate state; atomicity is handled by the caller.
- Import creates a NEW session from the old: it replaces current state atomically on success (broadcast happens in the socket layer).

## Verify
- [ ] Unit tests written: `src/import-export/snapshot.test.ts` — >90% coverage required (see root AGENTS.md §Unit testing)
- [ ] `npm run test` passes and `npm run test:coverage` shows >90% coverage for the module
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] Sanity check: round trip a small fixture through encode → decode and confirm it validates; confirm garbage/invalid input is rejected — or report that you could not run it

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 06.
