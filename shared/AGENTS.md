# shared/ — constants used by server and browser

Single source of truth for values both sides need (grid labels, cell id format, socket event names) so client and server never drift.

- `constants.ts` — placeholder. Keep it dependency-free and importable from both Node and the browser (ESM; imported by server code via relative path and bundled into the client by esbuild).
