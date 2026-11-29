# src/game/ — grid + state

Owns the 3x8 grid (rows 1–3, cols A–H) and the in-memory game state.

- `grid.js` — constants (row labels, column letters, cell id format like `C2`) and pure helper functions. No I/O.
- `state.js` — the single source of truth for characters (id, label, position, image data URL) and host actions (move character, add/remove character, upload image). All mutations are validated here before being applied or broadcast.

Rules: no Express/socket imports in this folder; keep it pure and testable. Host-only enforcement happens at the socket layer — this module validates shape and legality of actions.
