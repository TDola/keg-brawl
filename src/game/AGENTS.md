# src/game/ — grid + state

Owns the 3x8 grid (rows 1–3, cols A–H) and the in-memory game state.

- `grid.ts` — constants (row labels, column letters, cell id format like `C2`) and pure helper functions. No I/O.
- `state.ts` — the single source of truth: players (id, name, cell, team, low-res image data URL), keg position, currentTurn, bounded log of moves + dice rolls; and host actions (move character/keg, player CRUD, set turn, roll D6, session reset). All mutations are validated here before being applied or broadcast.

Rules: no Express/socket imports in this folder; keep it pure and testable. Host-only enforcement happens at the socket layer — this module validates shape and legality of actions.

Run & test after each change: see the root AGENTS.md run/test workflow (npm install → npm run build → npm start; npm run lint must pass). Build in small steps and test — do not batch untested changes.
