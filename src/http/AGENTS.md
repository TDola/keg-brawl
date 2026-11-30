# src/http/ — Express routes

Owns HTTP concerns only. Static files are served from `public/`; realtime sync goes through socket.io (see `src/net/`).

- `routes.ts` — static file serving from public/ + health check (GET /healthz). Thin handlers delegating to game/import-export modules. Export/import happens over socket events, not HTTP endpoints. Placeholder for now.

Rules: keep route handlers thin — delegate to `game/` and `import-export/` modules. Do not put game logic here.

Run & test after each change: see the root AGENTS.md run/test workflow (npm install → npm run build → npm start; npm run lint must pass; **npm run test must pass**). Build in small steps and test — do not batch untested changes.

**No unit tests here** — Express routes require a running HTTP server; test via manual E2E (PLAN.md §10).
