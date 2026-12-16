# client/ — React + TypeScript browser app (bundled by esbuild)

The browser UI. Source lives here; the built bundle is written to `public/dist/bundle.js` and served statically by Express. Do not edit `public/dist/bundle.js` by hand.

- `src/main.tsx` — entry point: mounts the React app into #root. The client imports `socket.io-client` from npm (bundled by esbuild into `public/dist/bundle.js`) — never load socket.io via an external script tag / CDN reference or the server's `/socket.io/socket.io.js` endpoint.
- `src/App.tsx` — top-level component: connection state machine (same-origin probe → IP/port prompt for external hosting) + session key flow (first joiner becomes host; existing session → guest by default with optional key re-entry to resume hosting), renders the board shell from Task 08 and live connection/session status. Characters, keg and log render in later tasks (10–12) — this task wires the socket only.
- `src/lib/serverTarget.ts` — external-hosting target resolution: localStorage load/save/clear of the full URL + validation/building of host/port/protocol into a socket URL (PLAN §2 #1). The static client never talks to anything except the socket connection target — no other HTTP calls from the browser.
- `src/lib/snapshot.ts` — local mirror of src/game/state.ts's Snapshot interface + light structural guard for data arriving over the wire (the client never imports server modules; keep this in sync with the server shape by hand).
- `src/components/ServerPrompt.tsx` — IP address / hostname + port prompt shown when the page is NOT served by the game server itself (PLAN §2 #1), with a change-server option to clear/edit the stored target.
- `src/components/SessionKeyPrompt.tsx` — session key entry forms: first joiner becomes host (no session yet); existing session → guest by default with optional key re-entry to resume hosting (PLAN §5 #1–#3). Wrong keys are never hard-denied — the user is treated as a guest and shown the server's message.
- `src/components/ExportImportPanel.tsx` — export/import UI (Task 13; PLAN §8): export text area available to ANY connected user (fetches the base64 string via `export:request` over socket — no HTTP endpoint); import paste-in is host-only (`import:submit`) — the server validates and replaces state atomically on success, and failure leaves state unchanged with the server's error shown. The export string never contains the session key.

Visual reference: `samples/` (repo root) holds two rough sample images of the grid — see the "Visual reference" section in the root AGENTS.md. They are illustrative only; PLAN.md is authoritative for behavior. The "+1" markers are fixed decorative drawings on the grid for roleplay purposes — no game logic (no scoring/validation/effects). Anything else beyond the plan (e.g. portraits overflowing cells) needs owner confirmation before implementation.

Rules:
- Viewers must never be able to mutate state from the client — all mutations go through the server and are validated there. The client renders what it receives; it does not invent truth.
- Keep event names in sync with `shared/constants.ts`. No frameworks beyond React + react-dom (approved stack); socket.io is an npm package on both sides — the client imports `socket.io-client` from npm and bundles it with esbuild, never via an external script tag / CDN reference or the server's `/socket.io/socket.io.js` endpoint. No other libraries without updating PLAN.md first.
- Images: downscale before upload via canvas to max 128px dimension, JPEG q0.8 if no transparency needed else PNG — never send full-resolution images to the server.
- The client must work when loaded from anywhere (e.g. GitHub Pages) — it connects to an arbitrary IP/port target entered by the user, not just same-origin. See PLAN.md deployment section for the mixed-content caveat: HTTPS pages cannot open ws:// connections to plain-HTTP self-hosted servers; local runs are fine.

Run & test after each change: see the root AGENTS.md run/test workflow (npm install → npm run build → npm start → open http://localhost:3000 in a browser if available, or curl /healthz and report what you could not verify; npm run typecheck and npm run lint must pass; **npm run test must pass for pure modules**). Build in small steps and test — do not batch untested changes.

**No unit tests here** — React components require DOM/browser APIs (canvas, clipboard, localStorage) that are impractical to mock in Jest. Validate the client via manual E2E testing (PLAN.md §10) and via `npm run test` for the pure server/shared modules that the client depends on.

The client is bundled by esbuild into `public/dist/bundle.js` (generated — never edit it by hand) and is NOT run by Node: keep JSX here only, and import shared constants from `../shared/constants.ts` with the explicit extension.
