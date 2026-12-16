# keg-brawl — agent task list

This is a series of small, cohesive tasks for building the project from `PLAN.md` (finalized). Each task lives in its own file under `tasks/` so an agent with limited context can load only what it needs.

## How to work here — read this first

1. **Pick ONE task** — the first unchecked one below, or the one you were assigned. Do not pick several at once.
2. Read that task file and `AGENTS.md` (root) before touching anything. `PLAN.md` is the source of truth for behavior; read the sections it references rather than guessing.
3. **Do only that one task.** When you are done — or blocked — mark the task `[x]` in this file, then **STOP**. Do not start the next task. The next agent picks up from where you left off.
4. If a step cannot be verified in your environment (e.g. no browser), say so explicitly and hand it to the owner or next agent — never claim something works that you did not verify.
5. **Never add dependencies** beyond PLAN.md §2 without updating `PLAN.md` first and getting explicit approval.
6. Run/test per AGENTS.md: `npm install` → `npm run build` → `npm start` → curl `/healthz` / open the app in a browser if available; `npm run typecheck` and `npm run lint` must pass before you call a step done. For pure-module tasks (Tasks 02–05), `npm run test` must also pass and `npm run test:coverage` must show **>90% coverage** — see the Unit testing section in root AGENTS.md.
7. If you get stuck, stop and report rather than pushing forward with broken code.
8. **Service lifecycle during tests:** if you start the service yourself (`npm start` / `node src/server.ts`) to run or verify your work, end it when you are done — do not leave a server running on port 3000 for the next agent or the owner to find. If one is already running and looks like a leftover from another agent, you have permission to kill it before starting your own (see root AGENTS.md §Run & test workflow).

## Task list (in order)

- [x] **Task 01** — Verify baseline tooling: `tasks/01-verify-baseline.md`
- [x] **Task 02** — Shared constants module: `tasks/02-shared-constants.md`
- [x] **Task 03** — Grid cell helpers: `tasks/03-grid-helpers.md`
- [x] **Task 04** — In-memory game state + validation: `tasks/04-game-state.md`
- [x] **Task 05** — Import/export snapshot encode/decode + validation: `tasks/05-snapshot-codec.md`
- [x] **Task 06** — Socket.io wiring (session key flow, host role, events): `tasks/06-socket-wiring.md`
- [x] **Task 07** — Express routes + server entry point: `tasks/07-http-server.md`
- [x] **Task 08** — Client shell (index.html, CSS, grid layout): `tasks/08-client-shell.md`
- [x] **Task 09** — Client socket wiring + session key prompt flow: `tasks/09-client-session-flow.md`
- [x] **Task 10** — Client grid rendering + drag & drop snap-to-grid: `tasks/10-client-drag-drop.md`
- [x] **Task 11** — Client player CRUD panel + image downscale: `tasks/11-client-crud-panel.md`
- [x] **Task 12** — Client turn control, dice button, log (+ session reset): `tasks/12-client-turn-dice-log.md`
- [x] **Task 13** — Client export/import UI: `tasks/13-client-export-import.md`
- [x] **Task 14** — Manual end-to-end test checklist: `tasks/14-e2e-test.md` (23/23 socket/HTTP checks passed; browser/visual checks NOT performed — no browser in this environment, handed to owner)
- [ ] **Task 15** — Docs + cleanup (README, AGENTS.md files, remove TODO placeholders): `tasks/15-docs-cleanup.md`

## Rules that apply to every task

- One task at a time; stop after it is done or blocked. Do not continue to the next task.
- Server code runs directly from source via Node 26's native TypeScript support — no build step, relative imports must include the explicit `.ts` extension, only erasable syntax (no enums/namespaces), use `import type` for type-only imports. See AGENTS.md "Native TypeScript".
- The client is bundled with esbuild into `public/dist/bundle.js` — never edit that file by hand; keep JSX in the client only.
- All mutations go through the server and are validated there; viewers are read-only. Never let client input bypass this.
- **Unit tests (pure modules only):** tasks that implement pure modules — `shared/constants.ts`, `src/game/grid.ts`, `src/game/state.ts`, `src/import-export/snapshot.ts` — must write Jest unit tests alongside the implementation achieving **>90% coverage** (branches/functions/lines/statements) before the task is marked done. I/O modules (socket, HTTP, server entry point) and client tasks are excluded from Jest by design; they rely on manual E2E testing instead. See root AGENTS.md §Unit testing for how to write tests.
