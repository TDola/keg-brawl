# Task 11 — Client player CRUD panel + image downscale

**Status:** pending · **Depends on:** Tasks 08–10 (client shell, session flow, grid rendering)

## Goal
Implement the host-only player CRUD panel with portrait upload via file input AND clipboard paste. Images are downscaled in the browser before upload — never send full-resolution images to the server.

## Requirements (PLAN.md §6; AGENTS.md folder map)
- File input AND clipboard paste support: users can paste screenshots (e.g. Windows + Shift + S, then Ctrl+V into the CRUD form) directly — no separate file picker is required.
- Client downscales before upload via canvas to low resolution: **max dimension 128px**, JPEG quality ~0.8 if no transparency is needed, otherwise PNG. Server validates on receipt (must be a `data:image/*` URL; rejects anything else) — do not bypass that validation client-side.
- CRUD forms: add a player (name + portrait upload + team select red | blue | none), update an existing player's name / portrait / team, remove a player. Host only — guests never see controls.
- Send mutations as `player:add` / `player:update` / `player:remove` socket events; the server validates and re-broadcasts (see Task 04). CRUD actions are NOT logged for viewers.

## Verify
- [ ] `npm run build` succeeds
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] Browser check if available: add a player via file picker and via clipboard paste (Ctrl+V), update name/team, remove — or say explicitly that no browser was available and hand the visual check to the owner/next agent

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 12.
