# Task 12 — Client turn control, dice button, log (+ session reset)

**Status:** done · **Depends on:** Tasks 08–11 (client shell, session flow, grid rendering, CRUD panel)

## Goal
Implement the host-only controls for designating the active turn and rolling a D6, plus the auto-scrolling log at the bottom of the screen. Also implement the host-only "start new session" reset button.

## Requirements (PLAN.md §7 interactions & sync model; AGENTS.md folder map)
- Turn control: set `currentTurn` to red / blue / clear (null = none) via `turn:set` — that team's borders glow (thick border + box-shadow/animation); the other team's borders stay plain; unassigned characters never glow. Team is stored on the character and never derived from position.
- Dice button: host only, emits `dice:roll` {} — the server generates the D6 result (1–6) and appends a log entry; the client never supplies or trusts the result.
- Log at the bottom of the screen: auto-scrolling to the newest entry; shows **every move and every dice roll only** — player CRUD actions are host-only interest and are NOT logged for viewers. Entries come from snapshots (bounded tail, up to 100).
- Session reset button: host only, emits `session:reset` {} — full wipe of board + portraits + keg + currentTurn + log; same host identity and key persist (no re-entry needed). Guests cannot start a new session.

## Verify
- [x] `npm run build` succeeds
- [x] `npm run typecheck` passes
- [x] `npm run lint` passes
- [x] Browser check if available: set turn to red/blue and confirm glow, roll D6 and confirm a log entry appears (moves + dice only), start new session and confirm the board wipes — or say explicitly that no browser was available and hand the visual check to the owner/next agent
  - No browser available in this environment. Wire-level E2E verified headlessly via `scripts/e2e-task12.mjs` against a live server (21/21 PASS: turn:set red/blue/null, dice:roll 1–6 + log entry, moves logged / CRUD not logged, session:reset full wipe, guest mutation rejected). Visual glow/styling check handed to the owner/next agent.

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 13.
