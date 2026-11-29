# Task 06 — Socket.io wiring (session key flow, host role, events)

**Status:** pending · **Depends on:** Tasks 02–05 (constants, grid, state, snapshot)

## Goal
Implement `src/net/socket.ts` — socket.io wiring: session key flow, host role, event handlers calling into state.ts, and broadcasts to viewers. Permissive CORS — anyone with the client can connect; this is deliberate and confirmed by owner, not an oversight. Binding to 0.0.0.0 by default with a `HOST` env override is handled in the server entry point (Task 07) per PLAN.md §2 deployment modes.

## Requirements (PLAN.md §5, §7, §10 step 6; AGENTS.md folder map)
- Permissive CORS — anyone with the client can connect; this is deliberate and confirmed by owner, not an oversight.
- Session key flow: first joiner enters a session key (any string they choose) and becomes host; server stores that key in memory only. On refresh, the host is prompted to join as guest or as host — if "host", they must re-enter their key; correct → resumed host; wrong → rejected with a message and treated as guest (never hard-denied). Guests cannot claim hosting with a different/new key: only the first joiner becomes host. A server hosts a single session at a time — no one can start a new one while an old session is live.
- Host disconnect: the session remains in memory until (a) the host explicitly starts a new session, (b) 15 minutes pass without reconnection (auto-wipe), or (c) the process dies/restarts. The key stays valid on reconnect within that window.
- Event handlers call into `state.ts` and broadcast the full snapshot to all viewers after every accepted mutation — including currentTurn and the updated log tail. **Never include `hostSessionKey` in any broadcast** (see Task 04). Viewers send nothing that mutates state; only host events are handled, validated server-side before being applied or broadcast.
- Events: `character:move` { id, cell } — reject occupied cells (unless keg) · `keg:move` { cell } — allowed anywhere · `player:add` / `player:update` / `player:remove` — host only CRUD · `turn:set` { team } — red | blue | null to clear · `session:reset` {} — host only, full wipe (board, portraits, keg, currentTurn, log); same host identity + key persist · `dice:roll` {} — host only, server generates the result and appends a log entry.
- Export/import over socket events: `export:request` (anyone) / `import:submit` (host only) — see PLAN.md §8 for validation semantics; on import failure return an error message and leave state unchanged.

## Verify
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] Manual check if possible: start the server (Task 07) and confirm a client can connect — or report that you could not verify socket behavior in your environment

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 07.
