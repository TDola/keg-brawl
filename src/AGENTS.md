# src/ — server-side code (Node 26)

Server entry point and modules. Express serves static files from `public/`; socket.io handles realtime sync. Only the host mutates state; viewers receive broadcasts. See root `AGENTS.md` for hard rules.

- `server.js` — entry point (placeholder)
- `game/grid.js` — grid constants + cell helpers (placeholder)
- `game/state.js` — in-memory state + host action validation (placeholder)
- `net/socket.js` — socket.io wiring, host authority, broadcasts (placeholder)
- `import-export/snapshot.js` — base64 snapshot encode/decode incl. images (placeholder)
- `http/routes.js` — Express routes: static serving, health check, export/import endpoints (placeholder)
