# src/http/ — Express routes

Owns HTTP concerns only. Static files are served from `public/`; realtime sync goes through socket.io (see `src/net/`).

- `routes.js` — health check, any export/import endpoints needed by the client UI. Placeholder for now.

Rules: keep route handlers thin — delegate to `game/` and `import-export/` modules. Do not put game logic here.
