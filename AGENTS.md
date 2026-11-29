# AGENTS.md — keg-brawl (root)

You are working on **keg-brawl**, a very basic online grid game. Read this file first, then `PLAN.md`, before touching anything.

## What the project is

A single host controls a 3x8 grid (rows labeled 1–3 vertically, columns A–H horizontally). Everyone else watches from their browser and stays in sync with the host's changes via websockets. The full game state — including custom character images uploaded during play — can be exported to / imported from a single base64 string that can be copied out or pasted back in.

## Hard rules for agents

1. **Do not add dependencies** beyond what's listed in PLAN.md §2 (Express, socket.io, React + react-dom, TypeScript/esbuild/ESLint dev tooling) without updating `PLAN.md` first and getting explicit approval. The goal is a small, free-hostable Node 26 app with minimal moving parts.
2. **Host authority:** only the host may mutate game state or move characters. Viewers are read-only; they receive broadcasts from the server. Never let client input bypass this — all mutations go through the server and are validated there.
3. **No code before the plan is approved.** The repo currently contains structure, placeholders, and `PLAN.md` only. Do not implement game logic until the owner signs off on the plan (the plan is largely resolved — see PLAN.md §12 — but final sign-off is still required).
4. Keep state in memory (no database) unless the plan changes that decision. Persistence across restarts comes from base64 import/export, not a DB.
5. Node 26 is required (see `.nvmrc` and `package.json` engines). Do not downgrade or use features requiring newer majors without updating the plan.
6. Keep files small and single-purpose. One module per concern; see folder map below.
7. When you add a feature, update this file (or the relevant subfolder AGENTS.md) if it changes how agents should work in that area.

## Folder map

| Path | Purpose |
| --- | --- |
| `src/server.ts` | Entry point: creates HTTP server, attaches socket.io, wires routes and game modules. Compiled to `dist/server.js` by tsc. Placeholder for now. |
| `src/game/grid.ts` | Grid constants (rows 1–3, cols A–H) and cell-id helpers (e.g. `C2`). Pure module, no I/O. Placeholder. |
| `src/game/state.ts` | In-memory game state: players (name, cell, team, low-res image), keg position, currentTurn, bounded log of moves + dice rolls; validation of host actions incl. player CRUD and D6 rolls. Pure module, no I/O. Placeholder. |
| `src/net/socket.ts` | socket.io wiring: client connection flow (IP/port prompt when external), session key flow, host role, event handlers calling into state.ts, broadcasts to viewers. Permissive CORS; bind 0.0.0.0 by default with `HOST` env override. Placeholder. |
| `src/import-export/snapshot.ts` | Base64 encode/decode of the full game state (including image data URLs, currentTurn, bounded log — NOT the session key); validation on import. Pure module. Placeholder. |
| `src/http/routes.ts` | Express routes: static file serving from `public/`, health check (`GET /healthz`). Thin handlers delegating to game/import-export modules. Placeholder. |
| `client/` | React + TypeScript source for the browser app (bundled by esbuild into `public/dist/bundle.js`): page shell, grid rendering with snap-to-grid drag & drop, host controls vs guest read-only view, player CRUD panel, dice button, import/export text areas (host only), auto-updating log at the bottom. Placeholders for now. |
| `public/` | Static assets served by Express: `index.html` shell, `css/style.css`, and built output in `dist/bundle.js` (generated — do not edit by hand). Placeholder files only for now. |
| `shared/constants.ts` | Constants shared between server and browser (grid labels, cell id format, event names). Dependency-free; imported by both sides. Placeholder. |
| `PLAN.md` | The detailed implementation plan — the source of truth for what gets built and in what order. Build it with the owner before coding. |

## Run & test workflow (required — do not skip)

You must be able to **run and see what you are building** before calling a step done. Build in small steps and test after each one:

1. `npm install` — installs dependencies from package.json (Express, socket.io, React + dev tooling). Requires Node 26+ (see `.nvmrc` / engines).
2. `npm run build` — compiles server TS with tsc into `dist/` and bundles the client with esbuild into `public/dist/bundle.js`. If this fails, fix it before doing anything else.
3. `npm start` — runs the server (default port 3000; Render sets its own `PORT`). The app is then available at `http://localhost:3000`.
4. Verify by actually running it:
   - `curl http://localhost:3000/healthz` should return a 200 JSON health response (once implemented — until then, expect connection refused; that's expected pre-implementation).
   - Open the app in a browser at `http://localhost:3000` and check what you built visually if possible. If no browser is available to you, say so explicitly rather than claiming it works — use curl/node scripts for HTTP checks instead.
5. Test each change against the manual end-to-end checklist in PLAN.md §10 (host join → CRUD → move → keg over portraits → turn glow → dice roll + log entry → refresh as host with key re-entry → guest sync → export/import round trip).
6. `npm run lint` — must pass before you call a step done. Fix lint errors, don't suppress them without approval.
7. If something can't be verified in your environment (e.g. visual browser check), state that plainly and hand the verification to the owner or next agent instead of pretending it passed.

**Small steps:** implement one planned step at a time, run/test after each, then move on. Do not batch multiple untested changes together. If you get stuck, stop and report rather than pushing forward with broken code.

## How to work here

- Start from `PLAN.md`; if a task is not covered by the plan, stop and ask rather than inventing scope.
- Implement one planned step at a time. Keep changes small and reviewable.
- After implementing, update the relevant AGENTS.md / PLAN.md notes so future agents inherit accurate context.
