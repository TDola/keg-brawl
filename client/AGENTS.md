# client/ — React + TypeScript browser app (bundled by esbuild)

The browser UI. Source lives here; the built bundle is written to `public/dist/bundle.js` and served statically by Express. Do not edit `public/dist/bundle.js` by hand.

- `src/main.tsx` — entry point: mounts the React app, connects socket.io (same-origin when served by the server itself; otherwise prompts for IP + port and stores it in localStorage), renders from server snapshots. Placeholder. The client imports `socket.io-client` from npm (bundled by esbuild into `public/dist/bundle.js`) — never load socket.io via an external script tag / CDN reference or the server's `/socket.io/socket.io.js` endpoint.
- `src/App.tsx` — top-level component: grid rendering area (3 rows x 8 cols), thick per-character team borders with glow for the active turn's team, keg layer on top, host controls vs guest read-only view, player CRUD panel, dice button, import/export text areas (host only), auto-updating log at the bottom. Placeholder.

Visual reference: `samples/` (repo root) holds two rough sample images of the grid — see the "Visual reference" section in the root AGENTS.md. They are illustrative only; PLAN.md is authoritative for behavior. The "+1" markers are fixed decorative drawings on the grid for roleplay purposes — no game logic (no scoring/validation/effects). Anything else beyond the plan (e.g. portraits overflowing cells) needs owner confirmation before implementation.

Rules:
- Viewers must never be able to mutate state from the client — all mutations go through the server and are validated there. The client renders what it receives; it does not invent truth.
- Keep event names in sync with `shared/constants.ts`. No frameworks beyond React + react-dom (approved stack); socket.io is an npm package on both sides — the client imports `socket.io-client` from npm and bundles it with esbuild, never via an external script tag / CDN reference or the server's `/socket.io/socket.io.js` endpoint. No other libraries without updating PLAN.md first.
- Images: downscale before upload via canvas to max 128px dimension, JPEG q0.8 if no transparency needed else PNG — never send full-resolution images to the server.
- The client must work when loaded from anywhere (e.g. GitHub Pages) — it connects to an arbitrary IP/port target entered by the user, not just same-origin. See PLAN.md deployment section for the mixed-content caveat: HTTPS pages cannot open ws:// connections to plain-HTTP self-hosted servers; local runs are fine.

Run & test after each change: see the root AGENTS.md run/test workflow (npm install → npm run build → npm start → open http://localhost:3000 in a browser if available, or curl /healthz and report what you could not verify; npm run typecheck and npm run lint must pass; **npm run test must pass for pure modules**). Build in small steps and test — do not batch untested changes.

**No unit tests here** — React components require DOM/browser APIs (canvas, clipboard, localStorage) that are impractical to mock in Jest. Validate the client via manual E2E testing (PLAN.md §10) and via `npm run test` for the pure server/shared modules that the client depends on.

The client is bundled by esbuild into `public/dist/bundle.js` (generated — never edit it by hand) and is NOT run by Node: keep JSX here only, and import shared constants from `../shared/constants.ts` with the explicit extension.
