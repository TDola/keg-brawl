# AGENTS.md — keg-brawl (root)

You are working on **keg-brawl**, a very basic online grid game. Read this file first, then `PLAN.md`, before touching anything.

## What the project is

A single host controls a 3x8 grid (rows labeled 1–3 vertically, columns A–H horizontally). Everyone else watches from their browser and stays in sync with the host's changes via websockets. The full game state — including custom character images uploaded during play — can be exported to / imported from a single base64 string that can be copied out or pasted back in.

## Hard rules for agents

1. **Do not add dependencies** beyond Express and socket.io without updating `PLAN.md` first and getting explicit approval. The goal is a small, free-hostable Node 26 app (Render) with minimal moving parts.
2. **Host authority:** only the host may mutate game state or move characters. Viewers are read-only; they receive broadcasts from the server. Never let client input bypass this — all mutations go through the server and are validated there.
3. **No code before the plan is approved.** The repo currently contains structure, placeholders, and `PLAN.md` only. Do not implement game logic until the owner signs off on the plan.
4. Keep state in memory (no database) unless the plan changes that decision. Persistence across restarts comes from base64 import/export, not a DB.
5. Node 26 is required (see `.nvmrc` and `package.json` engines). Do not downgrade or use features requiring newer majors without updating the plan.
6. Keep files small and single-purpose. One module per concern; see folder map below.
7. When you add a feature, update this file (or the relevant subfolder AGENTS.md) if it changes how agents should work in that area.

## Folder map

| Path | Purpose |
| --- | --- |
| `src/server.js` | Entry point: creates HTTP server, attaches socket.io, wires routes and game modules. Placeholder for now. |
| `src/game/grid.js` | Grid constants (rows 1–3, cols A–H) and cell-id helpers (e.g. `C2`). Placeholder. |
| `src/game/state.js` | In-memory game state: players (name, cell, team, low-res image), keg position, currentTurn, bounded log; validation of host actions incl. player CRUD and D6 rolls. Placeholder. |
| `src/net/socket.js` | socket.io wiring: connection handling, host election/identification, event handlers, broadcasts to viewers. Placeholder. |
| `src/import-export/snapshot.js` | Base64 encode/decode of the full game state (including image data URLs); validation on import. Placeholder. |
| `src/http/routes.js` | Express routes: static file serving, health check, any HTTP endpoints needed for export/import. Placeholder. |
| `public/` | Static client assets served by Express: `index.html`, `css/style.css`, `js/client.js` (browser-side rendering + socket client). Placeholders. |
| `shared/constants.js` | Constants shared between server and browser (grid labels, event names). Placeholder. |
| `PLAN.md` | The detailed implementation plan — the source of truth for what gets built and in what order. Build it with the owner before coding. |

## How to work here

- Start from `PLAN.md`; if a task is not covered by the plan, stop and ask rather than inventing scope.
- Implement one planned step at a time. Keep changes small and reviewable.
- After implementing, update the relevant AGENTS.md / PLAN.md notes so future agents inherit accurate context.
