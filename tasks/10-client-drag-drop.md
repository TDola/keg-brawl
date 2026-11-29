# Task 10 — Client grid rendering + drag & drop snap-to-grid

**Status:** pending · **Depends on:** Tasks 08–09 (client shell + socket wiring)

## Goal
Render characters and the keg from snapshots, with host-only drag & drop that snaps to grid. The server remains authoritative — a dropped cell is validated there and re-broadcast; the client never applies unvalidated changes as truth.

## Requirements (PLAN.md §7 interactions & sync model; AGENTS.md folder map)
- Render portraits in cells: thick red/blue border by team assignment (null = no border); glowing border when `currentTurn` matches the character's team; unassigned characters never glow. Team is stored on the character and never derived from position — placement and assignment are independent.
- Keg always renders on top regardless of draw order in state. One character per cell (keg exempt, can overlap anything).
- Drag & drop: HTML5 drag or pointer events + hit-testing against the grid; snap to grid on drop. Host only — guests never see controls and cannot move anything. Drops are sent as `character:move` / `keg:move` socket events with the target cell; the server validates (occupied cells rejected) and re-broadcasts.
- Do NOT implement portrait overflow beyond cell boundaries from samples/ — illustrative only, needs owner confirmation. Snap-to-grid placement is the required behavior.

## Verify
- [ ] `npm run build` succeeds
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] Browser check if available: drag a character to an empty cell (accepted), onto an occupied cell (rejected with feedback), keg over portraits (allowed) — or say explicitly that no browser was available and hand the visual check to the owner/next agent

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 11.
