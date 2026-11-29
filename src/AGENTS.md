# src/ — server-side code (Node 26)

Server entry point and modules. Express serves static files from `public/`; socket.io handles realtime sync. Only the host mutates state; viewers receive broadcasts. See root `AGENTS.md` for hard rules.

- `server.ts` — entry point (placeholder; compiled to dist/ by tsc)
- `game/grid.ts` — grid constants + cell helpers (placeholder)
- `game/state.ts` — in-memory state + host action validation (placeholder)
- `net/socket.ts` — socket.io wiring, host authority, broadcasts (placeholder)
- `import-export/snapshot.ts` — base64 snapshot encode/decode incl. images (placeholder)
- `http/routes.ts` — Express routes: static serving, health check (placeholder)

Run & test after each change: see the root AGENTS.md run/test workflow (npm install → npm run build → npm start → curl /healthz or open browser; npm run lint must pass). Build in small steps and test — do not batch untested changes.
