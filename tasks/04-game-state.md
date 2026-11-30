# Task 04 — In-memory game state + validation

**Status:** pending · **Depends on:** Tasks 02–03 (constants + grid helpers)

## Goal
Implement `src/game/state.ts` — the in-memory, server-side source of truth for all game state, with validation of host actions, D6 roll generation and snapshot serialization. Pure module: no I/O, no socket code.

## Requirements (PLAN.md §4, §7; AGENTS.md folder map)
State shape (see PLAN.md §4 for the full JSON sketch):
- `characters`: array of `{ id, label?, cell, team: "red" | "blue" | null, image }` — portrait stored as a low-res data URL; one character per cell (drops onto an occupied cell are rejected with feedback to the host). Keg is exempt and can overlap anything.
- `keg`: `{ cell }` — neutral object, no team.
- `currentTurn`: `"red" | "blue" | null` (null = none); drives which team's borders glow. Exported with state.
- `log`: bounded to **100 entries**, moves and dice rolls only — player CRUD actions are NOT logged for viewers. Each entry: `{ id, ts, kind: "move" | "dice", message }`.
- `hostSessionKey`: in memory ONLY — never written to disk, never included in exports or broadcasts (see Task 05 and the socket task).

Validation of host actions (reject with a clear error; caller decides how to surface it):
- Player CRUD: add / update / remove — label optional; portrait must be a `data:image/*` URL or rejected; cell must be valid and unoccupied by another character.
- Character move: reject occupied cells (unless keg, which is exempt). Keg move: allowed anywhere.
- Turn set: `red | blue | null` to clear.
- Session reset: full wipe of board + portraits + keg + currentTurn + log; same host identity and key persist — no re-entry needed.
- Dice roll: server generates the D6 result (1–6), never client-supplied; append a log entry.
- Snapshot serialization for broadcast to viewers — must NOT include `hostSessionKey`.

## Verify
- [ ] Unit tests written: `src/game/state.test.ts` — >90% coverage required (see root AGENTS.md §Unit testing)
- [ ] `npm run test` passes and `npm run test:coverage` shows >90% coverage for the module
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] Sanity check: quick Node one-liner exercising validation (e.g. occupied cell rejected, invalid image URL rejected, dice result within 1–6) — or report that you could not run it

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 05.
