# src/net/ — realtime sync (socket.io)

Owns all socket.io wiring. This is the only place that talks to clients over websockets.

- `socket.ts` — client connection flow (IP/port prompt when external), session key flow, host role, event handlers calling into state.ts, broadcast of state changes to viewers. Permissive CORS; bind 0.0.0.0 by default with HOST env override.

Rules: never mutate game state directly here — call into `src/game/state.ts` and let it validate. Viewers must be read-only; reject any client action that is not from the host. Keep event names in sync with `shared/constants.ts`. **No unit tests here** — socket.io requires real network connections; test via manual E2E (PLAN.md §10).

Run & test after each change: see the root AGENTS.md run/test workflow (npm install → npm run build → npm start; npm run lint must pass; **npm run test must pass**). Build in small steps and test — do not batch untested changes.
