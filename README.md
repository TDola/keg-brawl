# keg-brawl

A very basic online grid game written in TypeScript. A single host controls a 3x8 grid (rows labeled 1–3 vertically, columns A–H horizontally); everyone else watches from their browser and stays in sync with the host's changes via websockets. The full game state — including custom character portraits uploaded during play — can be exported to / imported from a single base64 string that can be copied out or pasted back in (import creates a new session from the old).

## Stack (planned, confirmed Nov 2026)

- Node.js 26 LTS 'Lithium' (v26.13.1 as of Nov 2026)
- TypeScript ^6.0.2 — pinned to 6.x because TS 7.x lacks a programmatic API and is not supported by `typescript-eslint` yet
- Express 5.3.0 (HTTP server + static file serving from `public/`)
- socket.io 4.8.4 (realtime sync between host and viewers; the server serves its own client bundle, so no separate npm client dep)
- React 19.3.1 + react-dom 19.3.1 (browser UI), bundled with esbuild 0.28.2 into `public/dist/bundle.js`
- ESLint 10.16.0 + typescript-eslint ^8.74.0 (flat config) for linting
- No other runtime dependencies — keep it that way unless PLAN.md is updated first

## Deployment modes

1. **Hosted by a service** (e.g. Render free web service) — provider serves both website and server from the same origin; Express serves `public/` statically, socket.io connects same-origin. No client prompt needed.
2. **Self-hosted** — someone runs the server themselves (not necessarily the game host), e.g. behind port forwarding on their router. The server binds to 0.0.0.0 by default (`HOST` env override) and listens on `PORT` (default 3000 locally; Render sets its own). Port forwarding is a deployment concern — binding correctly is required for it to work at all.
3. **Local / static-hosted client** — server runs with plain `node dist/server.js`; the browser client can also be served from a static host such as GitHub Pages, in which case anyone accessing it is first prompted to enter an IP address and port of the server they want to connect to (stored in localStorage for returning users).

**Mixed-content caveat:** an HTTPS page (e.g. GitHub Pages) cannot open `ws://` connections to a plain-HTTP self-hosted server — browsers refuse them regardless of app code. Local runs are fine (both sides http on localhost); for external hosting over the internet, the self-hosted server must be served over HTTPS with a real domain/TLS (e.g. behind Caddy or nginx with Let's Encrypt) so `wss://` works. The app does not bundle TLS — that is a deployment concern.

## Status

Base structure only — no game code yet. See `PLAN.md` for the detailed implementation plan (largely resolved; awaiting final owner sign-off) and `AGENTS.md` for how future agents should work here, including the run/test workflow.
