# src/net/ — realtime sync (socket.io)

Owns all socket.io wiring. This is the only place that talks to clients over websockets.

- `socket.js` — connection handling, host identification/election, event handlers for host actions, broadcast of state changes to viewers.

Rules: never mutate game state directly here — call into `src/game/state.js` and let it validate. Viewers must be read-only; reject any client action that is not from the host. Keep event names in sync with `shared/constants.js`.
