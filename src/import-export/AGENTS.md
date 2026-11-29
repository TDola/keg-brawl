# src/import-export/ — base64 snapshots

Owns the single-string export/import of the full game state (characters, positions, custom character images as data URLs).

- `snapshot.ts` — encode state -> base64 string; decode + validate a pasted string back into state. Import must reject malformed or untrusted input safely (size limits, schema validation) and never execute anything from the payload. Session key is excluded by design.

Rules: keep this module pure (no Express/socket imports) so it can be unit-tested. The base64 string is the only persistence mechanism — there is no database.

Run & test after each change: see the root AGENTS.md run/test workflow (npm install → npm run build → npm start; npm run lint must pass). Build in small steps and test — do not batch untested changes.
