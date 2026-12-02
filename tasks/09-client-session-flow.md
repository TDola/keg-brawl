# Task 09 — Client socket wiring + session key prompt flow

**Status:** pending · **Depends on:** Tasks 02–08 (constants, server, client shell)

## Goal
Wire the React client to the server and implement the connection/session-key flow. The client must work when loaded from anywhere — not just same-origin.

## Requirements (PLAN.md §2 deployment modes, §5 host flow; AGENTS.md folder map)
- On first load: if the page was NOT served by the server itself (external hosting like GitHub Pages or a different port), prompt for an IP address / hostname and port of the server target; store it in `localStorage` so returning users don't re-enter it every session, with a "change server" option to clear/edit it. If the page IS served by the server itself (local run, Render hosting), skip the prompt and connect same-origin automatically.
- Once connected: if no host is currently connected, the first joiner enters a session key (any string they choose) and becomes host; otherwise they join as guest (read-only view) — exactly as in PLAN.md §5. On refresh, the host is prompted again to join as guest or as host with their key re-entered; wrong key → treated as guest, never hard-denied.
- Render from `state:snapshot` events only — never invent truth client-side. The static client never talks to anything except the socket connection target (no other HTTP calls).
- The client imports `socket.io-client` from npm (bundled by esbuild into `public/dist/bundle.js`) — never load socket.io via an external script tag / CDN reference or the server's `/socket.io/socket.io.js` endpoint.
- Keep event names in sync with `shared/constants.ts`. No frameworks beyond React + react-dom; no other libraries without updating PLAN.md first.

## Verify
- [ ] `npm run build` succeeds
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] Browser check if available: same-origin connect, external prompt flow (change server option), session key prompt — or say explicitly that no browser was available and hand the visual check to the owner/next agent

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 10.
