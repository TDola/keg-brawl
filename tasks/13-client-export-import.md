# Task 13 — Client export/import UI

**Status:** pending · **Depends on:** Tasks 08–09 (client shell + session flow); server must support `export:request` / `import:submit` (Task 06)

## Goal
Implement the export text area (anyone can copy it out) and the host-only import paste-in. Transport is over socket events — no other HTTP calls from the browser.

## Requirements (PLAN.md §8; AGENTS.md folder map)
- Export: a plain text area showing the export string, available to ANY connected user (anyone can copy it out of the UI). Requested via `export:request` over socket — do not build a separate HTTP endpoint for this.
- Import: host only — the host pastes a string into a text area and submits it via `import:submit`; on success the board replaces current state atomically (new session from the old) and all viewers see the new snapshot; on failure show an error message and leave state unchanged.
- The export string contains characters incl. images, keg position, currentTurn and the bounded log tail — NOT the session key. Do not display or transmit anything beyond what the server sends in response to `export:request`.
- Guests never see import controls; their view is read-only (they can still copy the export string).

## Verify
- [ ] `npm run build` succeeds
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] Browser check if available: anyone copies the export string; host pastes it back in and sees an identical board, turn and log — or say explicitly that no browser was available and hand the visual check to the owner/next agent

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 14.
