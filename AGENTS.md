# AGENTS.md — keg-brawl (root)

You are working on **keg-brawl**, a very basic online grid game. Read this file first, then `PLAN.md`, before touching anything.

## What the project is

A single host controls a 3x8 grid (rows labeled 1–3 vertically, columns A–H horizontally). Everyone else watches from their browser and stays in sync with the host's changes via websockets. The full game state — including custom character images uploaded during play — can be exported to / imported from a single base64 string that can be copied out or pasted back in.

## Hard rules for agents

1. **Do not add dependencies** beyond what's listed in PLAN.md §2 (Express, socket.io, React + react-dom, TypeScript/esbuild/ESLint dev tooling) without updating `PLAN.md` first and getting explicit approval. The goal is a small, free-hostable Node 26 app with minimal moving parts.
2. **Host authority:** only the host may mutate game state or move characters. Viewers are read-only; they receive broadcasts from the server. Never let client input bypass this — all mutations go through the server and are validated there.
3. **No code before the plan is approved.** The repo currently contains structure, placeholders, and `PLAN.md` only. Do not implement game logic until the owner signs off on the plan (the plan is finalized — see PLAN.md §12).
4. Keep state in memory (no database) unless the plan changes that decision. Persistence across restarts comes from base64 import/export, not a DB.
5. Node 26 is required (see `.nvmrc` and `package.json` engines). Do not downgrade or use features requiring newer majors without updating the plan.
6. Keep files small and single-purpose. One module per concern; see folder map below.
7. When you add a feature, update this file (or the relevant subfolder AGENTS.md) if it changes how agents should work in that area.
8. **You must run and test your work before calling it done** — see the Run & test workflow below. Never claim something works that you did not verify; if a check cannot be performed in your environment, say so explicitly and hand it to the owner or next agent instead of pretending it passed.

## Folder map

| Path | Purpose |
| --- | --- |
| `src/server.ts` | Entry point: creates HTTP server, attaches socket.io, wires routes and game modules. Runs directly from source via Node's native TypeScript support — no build step. Placeholder for now. |
| `src/game/grid.ts` | Grid constants (rows 1–3, cols A–H) and cell-id helpers (e.g. `C2`). Pure module, no I/O. Placeholder. |
| `src/game/state.ts` | In-memory game state: players (name, cell, team, low-res image), keg position, currentTurn, bounded log of moves + dice rolls; validation of host actions incl. player CRUD and D6 rolls. Pure module, no I/O. Placeholder. |
| `src/net/socket.ts` | socket.io wiring: client connection flow (IP/port prompt when external), session key flow, host role, event handlers calling into state.ts, broadcasts to viewers. Permissive CORS; bind 0.0.0.0 by default with `HOST` env override. Placeholder. |
| `src/import-export/snapshot.ts` | Base64 encode/decode of the full game state (including image data URLs, currentTurn, bounded log — NOT the session key); validation on import. Pure module. Placeholder. |
| `src/http/routes.ts` | Express routes: static file serving from `public/`, health check (`GET /healthz`). Thin handlers delegating to game/import-export modules. Placeholder. |
| `client/` | React + TypeScript source for the browser app (bundled by esbuild into `public/dist/bundle.js`): page shell, grid rendering with snap-to-grid drag & drop, host controls vs guest read-only view, player CRUD panel, dice button, import/export text areas (host only), auto-updating log at the bottom. Placeholders for now. |
| `public/` | Static assets served by Express: `index.html` shell, `css/style.css`, and built output in `dist/bundle.js` (generated — do not edit by hand). Placeholder files only for now. |
| `shared/constants.ts` | Constants shared between server and browser (grid labels, cell id format, event names). Dependency-free; imported by both sides. Placeholder. |
| `PLAN.md` | The detailed implementation plan — the source of truth for what gets built and in what order. Build it with the owner before coding. |

## Visual reference (rough design — not authoritative)

`samples/` contains two sample images of the grid, included as a rough visual target for the client:
- `samples/grid empty sample.png` — bare board: black background around the grid; column letters A–H across the top and row numbers 1–3 down the left side; white cells except **A2 (red)** and **H2 (blue)** as team goals; red "+1" markers in column B (rows 1–3) and blue "+1" markers in column G (rows 1–3) — fixed decorative drawings for roleplay purposes only, not game logic; keg drawn as a brown circle at E2.
- `samples/grid with portraits and keg.png` — same board with character portraits placed (e.g. A1, B2, D3, E1, H2); portraits render larger than the cells they occupy and overlap neighbouring cells; the keg still renders on top at E2.

These images are a **rough design reference only** — PLAN.md remains the source of truth for behavior. The "+1" markers are fixed decorative drawings on the grid for roleplay purposes; they carry no game logic (no scoring, validation, or effects) and must not be wired into any rules. Anything else in the samples beyond what PLAN.md specifies (e.g. portraits overflowing cell boundaries) is illustrative and must not be implemented as-is without owner confirmation. The plan's required behaviors still apply: thick red/blue team borders with glow for the active turn's team, keg always on top, snap-to-grid placement, one character per cell (keg exempt).

## Run & test workflow (required — do not skip)

**You must be able to run and see what you are building before calling a step done. This is mandatory, not optional.** Build in small steps and test after each one:

1. `npm install` — installs dependencies from package.json (Express + socket.io at runtime; React/esbuild/TypeScript/ESLint as dev tooling). Requires Node 26+ (see `.nvmrc` / engines). If this fails, fix it before doing anything else.
2. `npm run build` — bundles the client with esbuild into `public/dist/bundle.js`. The server needs **no** build step: Node 26 runs TypeScript directly (see Native TypeScript below). If this fails, fix it before doing anything else.
3. `npm start` — runs the server from source at `http://localhost:3000` (default port; Render sets its own `PORT`). The app is then available in a browser or via curl.
4. Verify by actually running it:
   - `curl http://localhost:3000/healthz` should return a 200 JSON health response (once implemented — until then, expect connection refused; that's expected pre-implementation).
   - Open the app in a browser at `http://localhost:3000` and check what you built visually if possible. **If no browser is available to you, say so explicitly** rather than claiming it works — use curl/node scripts for HTTP checks instead (e.g. fetch `/healthz`, fetch `/index.html`, confirm the bundle loads).
   - If something can't be verified in your environment (e.g. visual browser check), state that plainly and hand the verification to the owner or next agent instead of pretending it passed.
5. `npm run typecheck` — runs `tsc --noEmit` for both server/shared and client code; must pass before you call a step done. Fix errors, don't suppress them without approval.
6. `npm run lint` — must pass before you call a step done. Fix lint errors, don't suppress them without approval.
7. Test each change against the manual end-to-end checklist in PLAN.md §10 (host join → CRUD → move → keg over portraits → turn glow → dice roll + log entry → refresh as host with key re-entry → guest sync → export/import round trip).

**Small steps:** implement one planned step at a time, run/test after each, then move on. Do not batch multiple untested changes together. If you get stuck, stop and report rather than pushing forward with broken code.

## Native TypeScript (Node 26) — how server code must be written

The server runs directly from `src/**/*.ts` via Node's built-in type stripping — there is no compile step and no `dist/` output for the server. Consequences:

- Relative imports in server code **must include the explicit file extension**, e.g. `import { ... } from './game/state.ts'` (not `'./game/state'`). Node requires it at runtime; tsc typechecks it via `allowImportingTsExtensions`.
- Only **erasable TypeScript syntax** is allowed: no enums, namespaces with runtime code, parameter properties, or import aliases — these need JavaScript code generation and will crash at startup (`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`). `tsc --noEmit` enforces this via `erasableSyntaxOnly`; keep it on.
- Use `import type { ... } from '...'` for type-only imports — plain value imports of types crash at runtime (`verbatimModuleSyntax` is on and will flag them).
- The client is **not** run by Node: it stays bundled with esbuild into `public/dist/bundle.js`, which Express serves as a static asset. Keep JSX in the client only — Node's type stripping does not support `.tsx` files. Never import client code from server code.
- Shared constants live in `shared/constants.ts` and are imported by both sides; keep them dependency-free, erasable-syntax-only, and free of runtime imports (no Node or DOM APIs) so they work on both platforms.

## How to work here

- Start from `PLAN.md`; if a task is not covered by the plan, stop and ask rather than inventing scope.
- Implement one planned step at a time. Keep changes small and reviewable.
- After implementing, update the relevant AGENTS.md / PLAN.md notes so future agents inherit accurate context.
