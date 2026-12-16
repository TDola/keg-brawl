# shared/ — constants used by server and browser

Single source of truth for values both sides need (grid labels, cell id format, socket event names) so client and server never drift.

- `constants.ts` — grid labels, cell id format, socket event names; unit-tested (`constants.test.ts`). Keep it dependency-free and importable from both Node and the browser (ESM; imported by server code via relative path and bundled into the client by esbuild).

**Unit tests required:** Write `shared/constants.test.ts` alongside the implementation — **>90% coverage required** (branches/functions/lines/statements). Even constants can have logic (validation helpers, cell ID parsing). See root AGENTS.md §Unit testing. Test that all constants have expected values, no duplicates, no drift between server and client constants.
