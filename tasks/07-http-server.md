# Task 07 — Express routes + server entry point

**Status:** pending · **Depends on:** Tasks 02–06 (constants, grid, state, snapshot, socket)

## Goal
Implement `src/http/routes.ts` and `src/server.ts` — Express static serving from `public/`, a health check route, and the wiring that ties everything together. The server runs directly from source via Node 26's native TypeScript support — no build step for the server.

## Requirements (PLAN.md §9, §10 step 7; AGENTS.md folder map)
- Express serves `public/` static files.
- Health check: `GET /healthz` → 200 JSON response (for Render's health checks and uptime monitoring). No other REST endpoints — export/import happens over socket events, not HTTP.
- Wire everything together in `src/server.ts`: create the HTTP server, attach socket.io, register routes and game modules. Read `PORT` from env (default 3000 locally; Render sets its own) and `HOST` from env (default 0.0.0.0 — required for self-hosting behind port forwarding).
- Relative imports in server code must include the explicit `.ts` extension; only erasable syntax; use `import type` for type-only imports. Never import client code from server code.

## Verify
- [ ] `npm run build` succeeds (client bundle exists)
- [ ] `npm start` runs without errors
- [ ] `curl http://localhost:3000/healthz` returns a 200 JSON response
- [ ] `curl -I http://localhost:3000/index.html` and `/dist/bundle.js` return 200 (after the client is built)
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 08.
