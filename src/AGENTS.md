# src/ — server-side code (Node 26)

Server entry point and modules. Express serves static files from `public/`; socket.io handles realtime sync. Only the host mutates state; viewers receive broadcasts. See root `AGENTS.md` for hard rules.

- `server.ts` — entry point (placeholder; runs directly from source via Node's native TypeScript support — no build step, no dist/ output)
- `game/grid.ts` — grid constants + cell helpers (placeholder)
- `game/state.ts` — in-memory state + host action validation (placeholder)
- `net/socket.ts` — socket.io wiring, host authority, broadcasts (placeholder)
- `import-export/snapshot.ts` — base64 snapshot encode/decode incl. images (placeholder)
- `http/routes.ts` — Express routes: static serving, health check (placeholder)

Run & test after each change: see the root AGENTS.md run/test workflow (npm install → npm run build → npm start → curl /healthz or open browser; npm run typecheck and npm run lint must pass; **npm run test must pass**). Build in small steps and test — do not batch untested changes.

**Note:** This folder contains both pure modules (game/, import-export/ — which need unit tests) and I/O modules (net/, http/, server.ts — which do not). Pure modules must have Jest unit tests alongside implementation achieving **>90% coverage** (branches/functions/lines/statements) — see root AGENTS.md §Unit testing. I/O modules are tested via manual E2E (PLAN.md §10) and are excluded from Jest by design.

Server code runs directly from `src/**/*.ts` via Node 26's native TypeScript support: relative imports must include the explicit `.ts` extension, only erasable syntax is allowed (no enums / runtime namespaces / parameter properties), and type-only imports must use `import type` — see the Native TypeScript section in the root AGENTS.md.
