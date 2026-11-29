# Task 01 — Verify baseline tooling

**Status:** pending · **Depends on:** none (first task)

## Goal
Confirm the repo builds, typechecks and lints before any game code is written. This verifies the environment works; it does not implement anything.

## Steps
1. Check Node version — must be 26+ (`node --version`; see `.nvmrc` / `engines`). If not, stop and report.
2. Run `npm install`. Fix only trivial issues needed to make it pass (e.g. a missing lockfile entry is NOT yours to redesign — report instead).
3. Run `npm run build` — bundles the client into `public/dist/bundle.js`. It should succeed even with placeholder client files.
4. Run `npm run typecheck` and `npm run lint` — both must pass (or you fix only trivial issues; otherwise report).
5. Report exactly what passed, what failed, and anything unverifiable in your environment. Do not implement game logic here.

## Verify
- [ ] `npm install` succeeds
- [ ] `npm run build` succeeds
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 02.
