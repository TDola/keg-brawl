# keg-brawl

A very basic online grid game written in TypeScript. A single host controls a 3x8 grid (rows labeled 1–3 vertically, columns A–H horizontally); everyone else watches from their browser and stays in sync with the host's changes via websockets. The full game state — including custom character portraits uploaded during play — can be exported to / imported from a single base64 string that can be copied out or pasted back in (import creates a new session from the old).

## Stack (confirmed)

- Node.js 26 LTS 'Lithium' (v26.13.1 as of Nov 2026)
- Node 26 runs the server directly from TypeScript source via built-in type stripping (no compile step, no `dist/` output) — relative imports must include the explicit `.ts` extension and only erasable syntax is allowed
- TypeScript ^6.0.2 — pinned to 6.x because TS 7.x lacks a programmatic API and is not supported by `typescript-eslint` yet; used for typechecking (`tsc --noEmit`) and linting, not for building the server
- Express 5.3.0 (HTTP server + static file serving from `public/`)
- socket.io + socket.io-client 4.8.4 (@latest; realtime sync between host and viewers — the server uses `socket.io`, the browser client imports `socket.io-client` from npm and bundles it with esbuild into `public/dist/bundle.js`; never loaded via an external script tag / CDN reference or the server's `/socket.io/socket.io.js` endpoint)
- React 19.3.1 + react-dom 19.3.1 (browser UI; devDependencies — bundled at build time, never imported by the server), bundled with esbuild 0.28.2 into `public/dist/bundle.js`
- ESLint 10.16.0 + typescript-eslint ^8.74.0 (flat config) for linting
- No other runtime dependencies — keep it that way unless PLAN.md is updated first

## Deployment modes

1. **Hosted by a service** (e.g. Render free web service) — provider serves both website and server from the same origin; Express serves `public/` statically, socket.io connects same-origin. No client prompt needed.
2. **Self-hosted** — someone runs the server themselves (not necessarily the game host), e.g. behind port forwarding on their router. The server binds to 0.0.0.0 by default (`HOST` env override) and listens on `PORT` (default 3000 locally; Render sets its own). Port forwarding is a deployment concern — binding correctly is required for it to work at all.
3. **Local / static-hosted client** — server runs with plain `node src/server.ts`; the browser client can also be served from a static host such as GitHub Pages, in which case anyone accessing it is first prompted to enter an IP address and port of the server they want to connect to (stored in localStorage for returning users).

**Mixed-content caveat:** an HTTPS page (e.g. GitHub Pages) cannot open `ws://` connections to a plain-HTTP self-hosted server — browsers refuse them regardless of app code. Local runs are fine (both sides http on localhost); for external hosting over the internet, the self-hosted server must be served over HTTPS with a real domain/TLS (e.g. behind Caddy or nginx with Let's Encrypt) so `wss://` works. The app does not bundle TLS — that is a deployment concern.

## Run & test

```sh
npm install        # requires Node 26+ (see .nvmrc / engines)
npm run build      # bundles the client into public/dist/bundle.js (server needs no build step)
npm start          # runs the server from source at http://localhost:3000
npm run typecheck  # tsc --noEmit for server/shared and client code
npm run lint       # eslint .
npm run test       # Jest unit tests for pure modules (src/game, src/import-export, shared)
npm run test:coverage  # coverage report — must exceed 90% before a step is marked done
```

Verify by actually running it — see `AGENTS.md` for the full required workflow (curl /healthz, browser check if available, explicit fallback when not). Never claim something works that you did not verify.

## Status

Complete. All planned features (PLAN.md §10 steps 1–11) are built and tested: 3x8 grid with team goals (A2 red, H2 blue), snap-to-grid drag & drop, host-only controls (player CRUD with image upload/clipboard paste, turn glow, D6 roll, session reset), read-only guest view, moves + dice-roll log, and base64 export/import round-trip. Pure modules have Jest unit tests at >90% coverage; the socket/HTTP E2E checklist passed (Task 14). See `PLAN.md` for the finalized implementation plan and `AGENTS.md` for the run/test workflow.
