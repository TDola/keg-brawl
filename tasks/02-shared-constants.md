# Task 02 — Shared constants module

**Status:** pending · **Depends on:** Task 01 (tooling verified)

## Goal
Implement `shared/constants.ts` — the single dependency-free source of truth for grid labels, cell id format and event names, imported by both server and client.

## Requirements (PLAN.md §3, §7; AGENTS.md folder map)
- Grid: rows labeled **1–3** (top to bottom), columns labeled **A–H** (left to right). Cell id format `<column><row>` — e.g. `C2` = column C, row 2. Total 24 cells. Cells A2 and H2 are the team goals (red / blue respectively).
- Team values: `"red" | "blue" | null` (null = unassigned). Log kinds: `"move" | "dice"`.
- Event names (finalize here, keep in sync with everything else): `host:join`, `character:move`, `keg:move`, `player:add`, `player:update`, `player:remove`, `turn:set`, `session:reset`, `dice:roll`, `state:snapshot`, `export:request`, `import:submit`.
- Dependency-free; erasable syntax only (no enums/namespaces); no Node or DOM APIs — it must work in both the browser bundle and Node directly. Use plain string constants / const objects.

## Verify
- [ ] Unit tests written: `shared/constants.test.ts` — >90% coverage required (see root AGENTS.md §Unit testing)
- [ ] `npm run test` passes and `npm run test:coverage` shows >90% coverage for the module
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] File has zero imports (dependency-free)

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 03.
