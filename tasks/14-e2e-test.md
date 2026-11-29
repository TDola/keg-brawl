# Task 14 — Manual end-to-end test checklist

**Status:** pending · **Depends on:** Tasks 01–13 (everything built)

## Goal
Run the full manual end-to-end checklist from PLAN.md §10 step 10 and report honestly what passed, what failed, and anything that could not be verified in your environment. Do NOT claim a visual/browser check passed if you did not actually perform it — say so explicitly instead.

## Checklist (PLAN.md §10 step 10)
- [ ] Host joins (first joiner enters a session key and becomes host)
- [ ] Add player via CRUD: name + portrait upload **or** clipboard paste + team assignment
- [ ] Move characters around the grid (snap to grid; occupied cells rejected with feedback)
- [ ] Keg moves over portraits (keg exempt from occupancy, always renders on top)
- [ ] Set turn to red/blue and confirm glow for that team's borders only
- [ ] Roll D6 and confirm a log entry appears (moves + dice rolls only; CRUD not logged)
- [ ] Refresh as host: re-enter the key, resume hosting (wrong key → treated as guest, never hard-denied)
- [ ] Guest view syncs with the board in real time
- [ ] Export string is copyable by anyone
- [ ] Clear state (start new session — full wipe) then import the string back in (host only) and verify identical board, turn and log

## Verify / report
- Report each step as pass/fail with evidence (screenshots if possible, or curl output for HTTP checks). If no browser is available, use `curl`/node scripts for HTTP checks (e.g. `GET /healthz`, fetching `/index.html` and the bundle) and state plainly that the visual check was not performed — hand it to the owner or next agent.
- Note anything unverifiable in your environment rather than pretending it passed.

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 15.
