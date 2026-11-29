# shared/ — constants used by server and browser

Single source of truth for values both sides need (grid labels, cell id format, socket event names) so client and server never drift.

- `constants.js` — placeholder. Keep it dependency-free and importable from both Node and the browser (plain ES module or UMD-style export as decided in PLAN.md).
