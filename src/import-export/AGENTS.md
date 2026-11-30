# src/import-export/ — base64 snapshots

Owns the single-string export/import of the full game state (characters, positions, custom character images as data URLs).

- `snapshot.ts` — encode state -> base64 string; decode + validate a pasted string back into state. Import must reject malformed or untrusted input safely (size limits, schema validation) and never execute anything from the payload. Session key is excluded by design.

Rules: keep this module pure (no Express/socket imports) so it can be unit-tested. The base64 string is the only persistence mechanism — there is no database.

Run & test after each change: see the root AGENTS.md run/test workflow (npm install → npm run build → npm start; npm run lint must pass; **npm run test must pass**). Build in small steps and test — do not batch untested changes.

**Unit tests required:** Write `src/import-export/snapshot.test.ts` alongside the implementation. Pure module (encode/decode + schema validation) — ideal for Jest 30.5 unit tests. See root AGENTS.md §Unit testing. Test happy paths (valid base64 → valid JSON), edge cases (truncated base64, oversized strings, invalid schema versions, malformed images, invalid cell IDs, log entries exceeding 100), and error paths (reject with clear error messages). **>90% coverage required** (branches/functions/lines/statements) — no lower-coverage exception; if you cannot reach it, fix the tests or report the gap.
