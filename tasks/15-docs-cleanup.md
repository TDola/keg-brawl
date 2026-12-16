# Task 15 — Docs + cleanup

**Status:** complete · **Depends on:** Tasks 01–14 (everything built and tested)

## Goal
Update the docs to reflect what was actually built and remove all placeholder TODO comments. This is the final task.

## Requirements (PLAN.md §10 step 11; AGENTS.md folder map)
- Update `README.md` and every `AGENTS.md` file (root, `src/`, `client/`, `public/`, `shared/`, `game/`, `http/`, `import-export/`, `net/`) to reflect the final state of the code — remove stale "placeholder" wording and TODO comments.
- Document deployment modes honestly (PLAN.md §2): hosted by a service (Render etc.), self-hosted behind port forwarding (bind 0.0.0.0 default, `HOST` env override), local/static-hosted client with the IP/port prompt stored in localStorage — including the mixed-content limitation: an HTTPS page cannot open `ws://` connections to a plain-HTTP self-hosted server; local runs are fine (both sides http on localhost) and external hosting requires TLS on the server side (e.g. Caddy/nginx with Let's Encrypt) so `wss://` works. The app does not bundle TLS — that is a deployment concern, documented in README and AGENTS.md.
- Remove all placeholder TODO comments from source files (`src/**/*.ts`, `client/src/**/*.tsx|*.ts`, `shared/constants.ts`, `public/index.html`, `public/css/style.css`) — no leftover placeholders should remain.
- Do NOT add dependencies or change behavior in this task; docs and cleanup only.

## Verify
- [x] No TODO placeholder comments remain in source files (grep for `TODO` / `placeholder` under `src/`, `client/src/`, `shared/`, `public/` — only legitimate HTML `placeholder=` input attributes remain)
- [x] README + AGENTS.md files accurately describe the built app and deployment modes (root, src/, src/http/, client/, public/, shared/ updated; src/game/, src/net/ were already accurate)
- [x] `npm run typecheck` passes
- [x] `npm run lint` passes
- [x] `npm run test` passes (158/158); server smoke test: `/healthz` 200, index + bundle 200; no stray server left on port 3000

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start any further task; the project is complete after this one.
