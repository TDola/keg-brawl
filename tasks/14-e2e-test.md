# Task 14 — Manual end-to-end test checklist

**Status:** done (socket/HTTP checks passed; browser/visual checks NOT performed — no browser in this environment, handed to owner) · **Depends on:** Tasks 01–13 (everything built)

## Goal
Run the full manual end-to-end checklist from PLAN.md §10 step 10 and report honestly what passed, what failed, and anything that could not be verified in your environment. Do NOT claim a visual/browser check passed if you did not actually perform it — say so explicitly instead.

## Checklist (PLAN.md §10 step 10)
- [x] Host joins (first joiner enters a session key and becomes host) — verified over real sockets: `{ok:true, role:"host"}`
- [x] Add player via CRUD: name + portrait upload **or** clipboard paste + team assignment — server-side CRUD verified (add/update/remove); occupied-cell add rejected with feedback. Browser upload/paste UI NOT visually verified (no browser)
- [x] Move characters around the grid (snap to grid; occupied cells rejected with feedback) — server validation verified; browser drag & drop NOT visually verified
- [x] Keg moves over portraits (keg exempt from occupancy, always renders on top) — server-side exemption verified; z-order rendering NOT visually verified
- [x] Set turn to red/blue and confirm glow for that team's borders only — currentTurn state verified; CSS glow NOT visually verified
- [x] Roll D6 and confirm a log entry appears (moves + dice rolls only; CRUD not logged) — verified: server-generated value 1–6, log grows only on moves/dice
- [x] Refresh as host: re-enter the key, resume hosting (wrong key → treated as guest, never hard-denied) — verified: correct key resumes host role; wrong key joins as guest with message
- [x] Guest view syncs with the board in real time — verified: guest received 11 snapshot broadcasts; guest mutations rejected
- [x] Export string is copyable by anyone — verified: guest export succeeded; export excludes session key
- [x] Clear state (start new session — full wipe) then import the string back in (host only) and verify identical board, turn and log — verified: reset wipes chars/turn/log; import restores board+turn; bad import rejected with state unchanged; guest import rejected

## Results (2026-11-28)
- Baseline: `npm run build`, `npm run typecheck`, `npm run lint` all pass; `npm test` 158/158 pass.
- E2E driven by a throwaway node script using socket.io-client against the real server on :3000: **23/23 checks passed** (HTTP healthz/index/bundle + all socket flows above). Server stopped afterwards; port 3000 left clean.
- **Not performed:** any browser/visual check (no browser available in this environment) — grid rendering, glow, portrait overlap, keg z-order, drag & drop, clipboard paste, localStorage server-target prompt, image downscale in canvas. Handed to the owner for a visual pass per AGENTS.md §Run & test workflow.

## Verify / report
- Report each step as pass/fail with evidence (screenshots if possible, or curl output for HTTP checks). If no browser is available, use `curl`/node scripts for HTTP checks (e.g. `GET /healthz`, fetching `/index.html` and the bundle) and state plainly that the visual check was not performed — hand it to the owner or next agent.
- Note anything unverifiable in your environment rather than pretending it passed.

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 15.
