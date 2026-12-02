# keg-brawl — detailed implementation plan

Status: **finalized**. All questions resolved; no outstanding items remain. Next agent is authorized to begin implementing.

## 1. Goals & non-goals

Goals:
- A very basic online grid game written in TypeScript, running on Node 26 — deployable three ways: (a) hosted by a service such as Render where the provider serves both website and server, (b) self-hosted by someone who runs the server themselves (e.g. behind port forwarding on their router), or (c) run locally with `node` / served from a static host like GitHub Pages for the client.
- One host controls the board; any number of viewers watch and stay in sync.
- Host drags/drops character portraits around the grid with snap-to-grid.
- Host can upload custom character portraits; stored as low-resolution base64 strings in memory.
- A neutral "Keg" that moves anywhere (even on top of portraits) and always renders on top.
- Columns A and H, row 2 (cells **A2** and **H2**) are the **goals** for each team and are coloured to match their team (red for A2, blue for H2). All other cells are white. Each portrait has an explicit host-assigned team shown by a thick red/blue border, and may be placed anywhere regardless of team.
- Host manages players via CRUD: add a player (name + portrait + team), update an existing player's name / portrait / team, and remove a player.
- Host designates which team's turn it is; that team's borders glow.
- Host can roll a D6 dice — the server generates the result (authoritative), not the client.
- An automatically updating log at the bottom of the screen shows **every move and every dice roll** only — player CRUD actions are host-only interest and are not logged for viewers. Bounded to 100 entries.
- Full state — including portraits, current turn, and the bounded log — exports to a single base64 string that can be copied out and pasted back in. **Anyone** can export the board (copy the string); only the host can import (paste a string back in to restore a session). Import creates a **new session from the old**: it replaces current state atomically on success (and leaves state unchanged on failure). The session key is deliberately excluded so the new session starts fresh with its own host.
- Session key flow: when the client connects and no host is connected, the first person who joins enters a session key (any string they choose) and becomes host; on refresh, the host is prompted to join as guest or as host and must re-enter their key to resume hosting. If the wrong key is entered, they can still join as a guest — never hard-denied.

Non-goals (for now):
- No database / persistent storage — state lives in memory; base64 import/export is the only persistence mechanism.
- No accounts, no matchmaking, no scoring rules beyond what's listed above.
- The browser client is React + TypeScript (bundled with esbuild); no other frameworks or libraries beyond what's listed in §2.

## 2. Tech stack (confirmed via web search, Nov 2026)

| Piece | Version / notes |
| --- | --- |
| Node.js | 26 LTS 'Lithium' (v26.13.1 as of Nov 2026); `engines: >=26` in package.json, `.nvmrc` = 26 |
| TypeScript | **^6.0.2** — pinned to the 6.x line on purpose: TS 7.x (latest tag 7.0.2) is a Go-native rewrite with no programmatic API and is not supported by `typescript-eslint` yet (peer range `>=4.8.4 <6.1.0`). Revisit when linting support lands. Used for typechecking (`tsc --noEmit`, strict) and linting only — the server does NOT need it to run: Node 26 executes TypeScript directly via built-in type stripping (stable since v25.2/v24.12). |
| Express | 5.3.0 — HTTP server + static file serving from `public/` |
| socket.io + socket.io-client | 4.8.4 (@latest) — realtime sync between host and viewers; the server uses `socket.io` (runtime dependency) and the browser client imports `socket.io-client` from npm (devDependency, bundled at build time by esbuild like React — never imported by the server). socket.io is an npm package on both sides: it is NOT loaded via an external script tag / CDN reference or the server's `/socket.io/socket.io.js` endpoint |
| React | 19.3.1 + react-dom 19.3.1 (client UI, devDependencies — bundled at build time by esbuild and never imported by the server); @types/react ^19.3.3 + @types/react-dom ^19.3.0 for types |
| esbuild | 0.28.2 — bundles the React client from `client/` into `public/dist/bundle.js` (single dev dependency, no framework build tooling) |
| ESLint | 10.16.0 + typescript-eslint ^8.74.0 — flat config (`eslint.config.js`); lints both server and client TS |
| Other deps | None beyond the above. Keep it that way unless this plan is updated first. |

Build/run: **the server runs directly from source** via Node's native TypeScript support — `node src/server.ts`, no compile step and no `dist/` output (Node 26 type stripping; relative imports must include the explicit `.ts` extension and only erasable syntax is allowed). The client is bundled with esbuild into `public/dist/bundle.js` and served by Express as a static asset; the npm-bundled `socket.io-client` ships inside that bundle (no external script tag / CDN reference). No other build tooling (no Vite/webpack/etc.) — keep it minimal.

Hosting: Render free web service (Node) for the hosted mode. Free tier sleeps after inactivity and has no persistent disk — fine, since state is in memory anyway. Websockets work on Render; socket.io handles the upgrade behind their proxy. `PORT` comes from the environment (Render sets it).

### Deployment modes

The app must support three ways of running, all sharing one codebase:

1. **Hosted by a service** (e.g. Render free web service) — the provider serves both the website and the Node server from the same origin. Express serves `public/` statically; socket.io connects same-origin. No client prompt needed.
2. **Self-hosted** — someone runs the server themselves (not necessarily the host of the game), e.g. behind port forwarding on their router so it's reachable from the internet. The server must bind to `0.0.0.0` by default (configurable via a `HOST` env var) and listen on `PORT` (default 3000 locally; Render sets its own). Port forwarding is a deployment concern, not app code — but binding correctly is required for it to work at all.
3. **Local / static-hosted client** — the server runs with plain `node src/server.ts` on a local machine (or anywhere else reachable); the browser client can also be served from a static host such as GitHub Pages, in which case it connects to an arbitrary server address instead of same-origin.

### Client connection flow (client is decoupled from its origin)

The React client must work when loaded from anywhere — not just the same origin that serves it:

1. On first load, if the page was **not** served by the server itself (i.e. external hosting like GitHub Pages or a different port), the user is prompted to enter an **IP address / hostname and port** of the server they want to connect to. The entered target is stored in `localStorage` so returning users don't re-enter it every session (with a "change server" option to clear/edit it). *(Confirmed by owner.)*
2. If the page **is** served by the server itself (local `node` run, Render hosting), skip the prompt and connect same-origin automatically.
3. Once connected to the socket, the normal session flow continues: if no host is currently connected, the first joiner enters a session key and becomes host; otherwise they join as guest (read-only view) — exactly as in the host flow section below. On refresh, the host is prompted again to join as guest or as host with their key re-entered.
4. **CORS / cross-origin:** socket.io must allow connections from arbitrary origins when the client is served externally (GitHub Pages → self-hosted server). Permissive CORS on the socket.io server — anyone with the client can connect; this is deliberate and confirmed by owner, not an oversight.
5. **Mixed content — decision:** yes, an HTTPS page (GitHub Pages) cannot open insecure `ws://` connections to a plain-HTTP self-hosted server; browsers refuse them regardless of what the app does. The appropriate handling is honest documentation + deployment guidance, not code that pretends otherwise: **local runs are fine** (both sides http on localhost — no mixed content), and for external hosting over the internet the self-hosted server must be served over HTTPS with a real domain/TLS (e.g. behind Caddy or nginx with Let's Encrypt) so `wss://` works. The app itself stays simple and does not bundle TLS — that is a deployment concern, documented in README and AGENTS.md.
6. The static client never talks to anything except the socket connection target — no other HTTP calls from the browser (export/import happens over socket events as before).

## 3. Grid model

- Vertical: rows labeled **1, 2, 3** (top to bottom).
- Horizontal: columns labeled **A–H** (left to right).
- Cell id format: `<column><row>` — e.g. `C2` = column C, row 2. Total 24 cells.
- Cells **A2** and **H2** (row 2, columns A and H) are the **goals** — coloured red and blue respectively. All other cells are white. Characters may be placed anywhere on the grid regardless of team.
- Fixed decorative "+1" markers are drawn on the grid (red in column B, rows 1–3; blue in column G, rows 1–3) for roleplay purposes only — they carry no game logic: no scoring, validation, or effects. They are part of the static grid rendering, not state.
- Each character has an explicit **team assignment** chosen by the host: `red`, `blue`, or unassigned. Assigning a team gives that portrait a thick red or blue border (e.g. 3–4px solid); unassigned portraits get no border. Team is stored on the character and never derived from position — placement and assignment are independent.

## 4. State model (in memory, server-side source of truth)

```jsonc
{
  "version": 1,                       // schema version for import validation
  "characters": [
    {
      "id": "char_<random>",
      "label": "Player name (optional)",
      "cell": "C2",                   // column letter + row number
      "team": "red" | "blue" | null,  // explicit host assignment; drives the thick border (null = no border)
      "image": "data:image/png;base64,..."  // low-res data URL, see portraits section
    }
  ],
  "keg": { "cell": "E2" },             // neutral object, no team
  "currentTurn": "red" | "blue" | null,// host-designated active team; its borders glow (null = none)
  "log": [                             // bounded history of moves + dice rolls only (see interactions section)
    { "id": "log_<random>", "ts": "2026-11-28T19:00:00.000Z", "kind": "move" | "dice" | ..., "message": "..." }
  ],
  "hostSessionKey": "<string>"         // in-memory only; NOT exported — see import/export section
}
```

Notes:
- Any number of characters allowed. One character per cell — drops onto an occupied cell are rejected with feedback to the host; keg is exempt and can overlap anything. *(Confirmed by owner.)*
- Team assignment is explicit per character and independent of cell position: the thick border is purely visual — it never affects movement or validation rules.
- The keg has no team; it renders above all portraits at all times (z-index / draw order).
- `currentTurn` is host-designated and independent of where characters sit; it drives which team's borders glow (thick border + glow class). Unassigned/null = no glow. It **is exported** with state — a fresh session created from the export restores which team's turn it is.
- The log is bounded to **100 entries** and contains **moves and dice rolls only** — player CRUD actions are host-only interest and are not logged for viewers. It is exported with state (see import/export section) so a fresh session created from the export shows the same history. *(Confirmed by owner — export as visible.)*
- `hostSessionKey` lives only in memory on the server. It is never written to disk or included in exports — see the import/export section for why.

## 5. Host flow & session key

1. App starts → no host exists yet. First person who connects sees a prompt: enter a **session key** (any string they choose) and become the host. Server stores that key in memory; that socket is marked as host.
2. If someone else connects while a host session exists, they are guests by default — read-only viewers. Guests can never claim hosting with a different/new key: only the first joiner becomes host. On refresh, a guest is prompted again to join as guest or enter the host key; since they don't know it, they cannot take over and remain guests until the session ends (host disconnect + 15-minute timeout, or the host explicitly starts a new session). A server hosts a single session at a time — no one can start a new one while an old session is live.
3. Host refreshes / reconnects → client prompts: **join as guest** or **join as host**. If "host", they must enter their session key again; server validates it against the in-memory key. Correct → resumed host (same socket identity/role). Wrong → rejected with a message and treated as guest — never hard-denied.
4. Host disconnects: the session **remains in memory** until either (a) the host explicitly starts a new session, (b) 15 minutes pass without a reconnection (auto-wipe), or (c) the process is killed / server restarts. The key stays valid on reconnect within that window; if the process dies, the next joiner becomes a fresh host with a new key. Only the host can start a new session — guests cannot, and no one else can claim hosting while the old session lives.
5. Guests never see controls; they can **export** (copy the string) but only the host can **import** (paste a string back in).

## 6. Character portraits & image handling

- Host uploads a portrait (file input in the browser, or **paste from clipboard** — e.g. Windows + Shift + S screenshot, then Ctrl+V into the CRUD form). Client downscales it **before upload** via canvas to low resolution: **max dimension 128px**, JPEG quality ~0.8 if no transparency is needed, otherwise PNG. This keeps memory and base64 strings small enough for the free tier. *(Confirmed by owner — 128px accepted.)*
- Server validates on receipt: must be a `data:image/*` URL; rejects anything else. Stores the data URL in memory only.
- Host manages players via **CRUD**: add a player (name + portrait upload + team assignment), update an existing player's name / portrait / team, and remove a player. *(This supersedes the earlier "swap in/out" wording — resolved by owner.)*
- Images are part of the export string (see import/export section).

## 7. Interactions & sync model

- All mutations go through socket events from the host only, validated server-side in `src/game/state.ts` before being applied or broadcast. Viewers send nothing that mutates state.
- Events (names to be finalized in `shared/constants.ts`):
  - `host:join` / session key entry → host role granted
  - `character:move` { id, cell } — snap to grid; reject occupied cells (unless keg)
  - `keg:move` { cell } — allowed anywhere, including over portraits
  - `player:add` { label?, image dataURL, cell, team? } / `player:update` { id, label?, image?, team? } / `player:remove` { id } — host only CRUD (name/portrait/team; portrait changes go through the same downscale + validation as uploads)
  - `turn:set` { team } — host only; designates which team's turn it is (team = "red" | "blue" | null to clear). That team's borders glow.
  - `session:reset` {} — host only; starts a new session by wiping the board and portraits (and keg, currentTurn, and log — full reset of game state) and broadcasting an empty state. The same host identity + key persist; no re-entry needed.
  - `dice:roll` {} — host only; server generates the D6 result (1–6) and appends a log entry. Client never supplies or trusts the result.
  - `state:snapshot` (server → all) — full state broadcast after every accepted mutation, including currentTurn and the updated log tail; viewers re-render from it. Simple and correct at this scale; no delta protocol needed yet.
  - `export:request` (anyone) / `import:submit` (host only) — see import/export section
- Drag & drop is client-side (HTML5 drag or pointer events + canvas/DOM hit-testing against the grid), but the server remains authoritative: a dropped cell is validated and re-broadcast. Client never applies unvalidated changes as truth.
- Keg always renders on top regardless of draw order in state.
- **Log**: every accepted move (character or keg) and every dice roll appends a log entry server-side; the client renders the log at the bottom of the screen, auto-scrolling to the newest entry. Log entries are part of the broadcast snapshot so viewers see identical history. *(Resolved by owner: moves + dice rolls only; CRUD and turn changes are not logged.)*
- **Turn glow**: when `currentTurn` is set, every character with that team gets a glowing border (thick + box-shadow/animation); the other team's borders stay plain. Unassigned characters never glow.

## 8. Import / export (single base64 string)

- **Export** (anyone): server serializes the full state JSON (characters incl. images, keg position, currentTurn, bounded log — NOT the session key) → UTF-8 → base64. Any connected user can copy it out of a plain text area in the UI.
- **Import** (host only): host pastes a string into a text area; client sends it to the server over socket; server decodes, validates schema, and replaces current state atomically on success — creating a new session from the old — broadcasting the new snapshot to all viewers. On failure, returns an error message and leaves state unchanged.
- The log is exported as visible (the bounded tail of up to 100 entries); it is not padded or reconstructed beyond what's in memory. *(Confirmed by owner.)*
- Validation: base64 must decode to valid JSON; `version` must be supported; every character's cell and team must be valid; image data URLs must match the expected format; currentTurn must be "red" | "blue" | null; log entries must have a known kind and bounded length. Anything else → reject with a clear error.
- The session key is deliberately excluded from exports: the export exists to create a **new session** from the old state, and the new session starts with its own host identity — importing does not grant or restore host identity; the host re-enters their key as usual after an import (or if they're already authenticated, nothing changes). *(Confirmed by owner.)*

## 9. HTTP layer (Express)

- Serves `public/` static files.
- Health check route (e.g. `GET /healthz` → 200 JSON) for Render's health checks and uptime monitoring.
- No other REST endpoints needed — export/import happens over socket events (host-only text areas in the UI) to keep a single channel and avoid duplicating logic in two places. *(Confirmed by owner.)*

## 10. File-by-file implementation order (after plan approval)

All server code is TypeScript in `src/`, run directly from source via Node's native TypeScript support (no compile step); the client is React + TypeScript in `client/` bundled with esbuild into `public/dist/bundle.js`. Shared constants live in `shared/constants.ts` and are imported by both sides. **Every pure module must have unit tests written with Jest 30.5 alongside implementation — and those tests must achieve >90% coverage (branches/functions/lines/statements) before the step is marked done.** I/O modules (socket, HTTP, server entry point) and the client are excluded from Jest by design; they are validated via manual E2E testing (step 10) instead. See root AGENTS.md §Unit testing for how.

1. Tooling: `package.json` scripts (`start` runs `node src/server.ts` directly; `build` bundles the client only; `typecheck` runs `tsc --noEmit` for server and client; `lint`; `test` runs Jest; `test:watch` and `test:coverage`), root `tsconfig.json` + `client/tsconfig.json` (strict, erasable-syntax-only, verbatimModuleSyntax), `jest.config.ts` (ts-jest + ESM config), `eslint.config.js` (flat config + typescript-eslint).
2. `shared/constants.ts` — grid labels, cell id format, event names. **Write `shared/constants.test.ts` — >90% coverage required.**
3. `src/game/grid.ts` — pure constants + cell helpers (parse/validate cell ids; left/right zone labels for display only). **Write `src/game/grid.test.ts` — >90% coverage required.**
4. `src/game/state.ts` — in-memory state (players incl. team + images, keg, currentTurn, bounded log of moves + dice rolls), validation of host actions, D6 roll generation, snapshot serialization. Pure module, no I/O. **Write `src/game/state.test.ts` — >90% coverage required.**
5. `src/import-export/snapshot.ts` — base64 encode/decode + schema validation (incl. images, turn, log; session key excluded). Pure module. **Write `src/import-export/snapshot.test.ts` — >90% coverage required.**
6. `src/net/socket.ts` — socket.io wiring: client connection flow (IP/port prompt when external), session key flow, host role, event handlers calling into state.ts, broadcasts to viewers. Permissive CORS; bind 0.0.0.0 by default with `HOST` env override.
7. `src/http/routes.ts` + `src/server.ts` — Express static serving from `public/` + health check (`GET /healthz`); wire everything together; read `PORT`/`HOST` from env.
8. `client/` React app: page shell (grid layout 3 rows x 8 cols, all cells white except **A2** (red) and **H2** (blue) as team goals, thick per-character team borders with glow for the active turn's team, keg layer on top), host controls vs guest read-only view, player CRUD panel (file input + **clipboard paste support**), dice button, export text area (anyone can copy) / import text area (host only), auto-updating log at the bottom.
9. Client logic: rendering from snapshots, drag & drop with snap-to-grid, image downscale before upload (128px max dim), session key prompt flow, player CRUD form handling, dice roll button, export copy-out / import paste-in UI, localStorage server target + "change server" option.
10. Manual end-to-end test: host join → add player via CRUD (name + portrait upload **or clipboard paste** + team) → move around grid → keg over portraits → set turn to red/blue and confirm glow → roll D6 and confirm log entry (simple text) → refresh as host (re-enter key) → guest view sync → export string (anyone can copy) → clear state → import string (host only) → verify identical board, turn, and log.
11. Update README + AGENTS.md files to reflect what was built; remove placeholder TODO comments.

**Build in small steps and test after each step** — see AGENTS.md for the run/test workflow (install → build → start → curl health check / open browser → run unit tests). Do not implement everything at once.

## 12. Decisions & remaining items (owner-confirmed, Nov 2026)

Resolved by owner:
1. Portraits may be placed in any grid square. Cells A2 (red) and H2 (blue) are the team goals, coloured to match. All other cells are white.
2. One character per cell, no stacking; keg exempt and always renders on top.
3. Session key excluded from exports (export is for creating a new session from the old).
4. Host disconnect keeps the session in memory until the host starts a new session, 15 minutes pass without reconnection, or the process dies.
5. Wrong key → join as guest, never hard-denied.
6. Image downscale: max dimension 128px (JPEG q0.8 if no transparency needed, else PNG).
7. Guests never see the export string; their view is read-only.
8. Log contains moves + dice rolls only, capped at 100 entries; CRUD and turn changes are not logged.
9. currentTurn IS exported with state (and so is the bounded log — as visible).
10. Client connection flow: entered server IP/port stored in localStorage for returning users (with "change server" option).
11. CORS permissive — anyone with the client can connect; deliberate and confirmed.
12. Mixed content: HTTPS page cannot open ws:// to a plain-HTTP self-hosted server — documented as an honest limitation; local runs fine, external hosting requires TLS on the server side (see deployment section). The app does not bundle TLS.
13. Export is available to **anyone** (copy the string); import is **host-only** (paste a string back in to restore a session). Transport over socket events.
14. Start a new session wipes the board and portraits — **full reset** (board, keg, currentTurn, log); same host identity + key persist. *(Confirmed by owner.)*
15. Future agents must be able to run and test their work: see AGENTS.md for how to install/build/run/test, and build in small steps with testing after each step.
16. Image paste from clipboard: users can paste screenshots (e.g. Windows + Shift + S) directly into the CRUD form via Ctrl+V. No separate file picker is required. *(Confirmed by owner.)*
17. Session timeout: if the host disconnects and does not reconnect within **15 minutes**, the session is automatically wiped. The app assumes the host will rejoin and enter their code; this timeout prevents zombie sessions from holding a board hostage indefinitely. *(Confirmed by owner.)*
18. Guests cannot claim hosting with a different/new key — only the first joiner becomes host. On refresh, guests are prompted again to join as guest or enter the host key; without it they remain guests and cannot take over. A server hosts a single session at a time: no one can start a new session until the old one ends (host-initiated reset) or times out after 15 minutes of the host being missing. *(Confirmed by owner.)*
19. The "+1" markers in column B (red) and column G (blue) are fixed decorative drawings on the grid for roleplay purposes — not game logic, no scoring/validation/effects; they are part of the static grid rendering, not state. *(Confirmed by owner.)*

Remaining minor items: none — all questions resolved; plan is finalized.
