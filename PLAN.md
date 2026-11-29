# keg-brawl — detailed implementation plan (DRAFT for owner review)

Status: **draft**. No code has been written yet. This document is the source of truth for what gets built and in what order. Do not implement until the owner signs off.

## 1. Goals & non-goals

Goals:
- A very basic online grid game hosted on a free tier (Render), Node 26.
- One host controls the board; any number of viewers watch and stay in sync.
- Host drags/drops character portraits around the grid with snap-to-grid.
- Host can upload custom character portraits; stored as low-resolution base64 strings in memory.
- A neutral "Keg" that moves anywhere (even on top of portraits) and always renders on top.
- Left half (columns A–D) is the RED zone, right half (E–H) is the BLUE zone — visual convention only; each portrait has an explicit host-assigned team shown by a thick red/blue border, and may be placed anywhere regardless of team.
- Host manages players via CRUD: add a player (name + portrait + team), update an existing player's name / portrait / team, and remove a player.
- Host designates which team's turn it is; that team's borders glow.
- Host can roll a D6 dice — the server generates the result (authoritative), not the client.
- An automatically updating log at the bottom of the screen shows every move and every dice roll (and other host actions, see open questions).
- Full state — including portraits, current turn, and log — exports to a single base64 string that can be copied out and pasted back in (import replaces current state).
- Session key flow: first person to join after app start enters a session key and becomes host; on refresh, the host is prompted to join as guest or as host and must re-enter their key to resume hosting.

Non-goals (for now):
- No database / persistent storage — state lives in memory; base64 import/export is the only persistence mechanism.
- No accounts, no matchmaking, no scoring rules beyond what's listed above.
- No build step for the client — plain HTML/CSS/JS served by Express.

## 2. Tech stack (confirmed via web search, Nov 2026)

| Piece | Version / notes |
| --- | --- |
| Node.js | 26 LTS 'Lithium' (v26.13.1 as of Nov 2026); `engines: >=26` in package.json, `.nvmrc` = 26 |
| Express | 5.3.0 — HTTP server + static file serving from `public/` |
| socket.io | 4.8.4 — realtime sync between host and viewers |
| Other deps | None. Keep it that way unless this plan is updated first. |

Hosting: Render free web service (Node). Free tier sleeps after inactivity and has no persistent disk — fine, since state is in memory anyway. Websockets work on Render; socket.io handles the upgrade behind their proxy. `PORT` comes from the environment (Render sets it).

## 3. Grid model

- Vertical: rows labeled **1, 2, 3** (top to bottom).
- Horizontal: columns labeled **A–H** (left to right).
- Cell id format: `<column><row>` — e.g. `C2` = column C, row 2. Total 24 cells.
- Team zones by column: left half **A–D = RED zone**, right half **E–H = BLUE zone** (4 columns each). Rows are shared across both halves. This is a visual/spatial convention only — characters may be placed anywhere on the grid regardless of team.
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
      "image": "data:image/png;base64,..."  // low-res data URL, see §6
    }
  ],
  "keg": { "cell": "E2" },             // neutral object, no team
  "currentTurn": "red" | "blue" | null,// host-designated active team; its borders glow (null = none)
  "log": [                             // bounded history of recent events (see §7)
    { "id": "log_<random>", "ts": "2026-11-28T19:00:00.000Z", "kind": "move" | "dice" | ..., "message": "..." }
  ],
  "hostSessionKey": "<string>"         // in-memory only; NOT exported (see §9)
}
```

Notes:
- Any number of characters allowed. Multiple characters may share a cell? *(Propose: no — one character per cell, host gets feedback if they drop onto an occupied cell. Keg is exempt and can overlap anything.)*
- Team assignment is explicit per character and independent of cell position: a red-team portrait may sit in the blue zone and vice versa. The thick border is purely visual — it never affects movement or validation rules.
- The keg has no team; it renders above all portraits at all times (z-index / draw order).
- `currentTurn` is host-designated and independent of where characters sit; it drives which team's borders glow (thick border + glow class). Unassigned/null = no glow.
- The log is bounded (proposed: last 100 entries) so exports stay small enough for the free tier. It is exported with state — see §8.
- `hostSessionKey` lives only in memory on the server. It is never written to disk or included in exports — see §9 for why.

## 5. Host flow & session key

1. App starts → no host exists yet. First person who connects sees a prompt: enter a **session key** (any string they choose) and become the host. Server stores that key in memory; that socket is marked as host.
2. If someone else connects while a host session exists, they are guests by default — read-only viewers. *(Open question: should non-hosts be able to claim hosting with a different/new key? Proposed answer: no — only the first joiner becomes host; everyone else is a guest until the host refreshes or disconnects and the session ends.)*
3. Host refreshes / reconnects → client prompts: **join as guest** or **join as host**. If "host", they must enter their session key again; server validates it against the in-memory key. Correct → resumed host (same socket identity/role). Wrong → rejected with a message and treated as guest (or denied — see open questions).
4. Host disconnects: proposed behavior is that the host role persists for the session (key still valid on reconnect within the same server process), but if the server restarts or the key is lost, the next joiner becomes a fresh host with a new key. *(Confirm this vs "host must be present at all times".)*
5. Guests never see controls; they only receive broadcasts and can copy/paste nothing — export/import UI is host-only.

## 6. Character portraits & image handling

- Host uploads a portrait (file input in the browser). Client downscales it **before upload** via canvas to low resolution: max dimension ~128px, PNG or JPEG data URL. This keeps memory and base64 strings small enough for the free tier. *(Confirm exact size/format — proposed 128px max dim, JPEG quality ~0.8 if no transparency needed, else PNG.)*
- Server validates on receipt: must be a `data:image/*` URL within a size cap (e.g. ≤ 200 KB decoded); rejects anything else. Stores the data URL in memory only.
- Host manages players via **CRUD**: add a player (name + portrait upload + team assignment), update an existing player's name / portrait / team, and remove a player. *(This supersedes the earlier "swap in/out" wording — resolved by owner.)*
- Images are part of the export string (see §8).

## 7. Interactions & sync model

- All mutations go through socket events from the host only, validated server-side in `src/game/state.js` before being applied or broadcast. Viewers send nothing that mutates state.
- Events (names to be finalized in `shared/constants.js`):
  - `host:join` / session key entry → host role granted
  - `character:move` { id, cell } — snap to grid; reject occupied cells (unless keg)
  - `keg:move` { cell } — allowed anywhere, including over portraits
  - `character:add` { label?, image dataURL, cell, team? } / `character:replaceImage` { id, image } / `character:remove` { id }
  - `character:setTeam` { id, team } — host only; sets/clears the thick red/blue border (team = "red" | "blue" | null)
  - `player:add` { label?, image dataURL, cell, team? } / `player:update` { id, label?, image?, team? } / `player:remove` { id } — host only CRUD (name/portrait/team; portrait changes go through the same downscale + validation as uploads)
  - `turn:set` { team } — host only; designates which team's turn it is (team = "red" | "blue" | null to clear). That team's borders glow.
  - `dice:roll` {} — host only; server generates the D6 result (1–6) and appends a log entry. Client never supplies or trusts the result.
  - `state:snapshot` (server → all) — full state broadcast after every accepted mutation, including currentTurn and the updated log tail; viewers re-render from it. Simple and correct at this scale; no delta protocol needed yet.
  - `export:request` / `import:submit` (host only) — see §8
- Drag & drop is client-side (HTML5 drag or pointer events + canvas/DOM hit-testing against the grid), but the server remains authoritative: a dropped cell is validated and re-broadcast. Client never applies unvalidated changes as truth.
- Keg always renders on top regardless of draw order in state.
- **Log**: every accepted move (character or keg) and every dice roll appends a log entry server-side; the client renders the log at the bottom of the screen, auto-scrolling to the newest entry. Log entries are part of the broadcast snapshot so viewers see identical history. *(Open question: should player CRUD actions and turn changes also be logged? Proposed yes — flagged in §11.)*
- **Turn glow**: when `currentTurn` is set, every character with that team gets a glowing border (thick + box-shadow/animation); the other team's borders stay plain. Unassigned characters never glow.

## 8. Import / export (single base64 string)

- **Export** (host only): server serializes the full state JSON (characters incl. images, keg position, currentTurn, bounded log — NOT the session key) → UTF-8 → base64. Host copies it out of a text box in the UI.
- **Import** (host only): host pastes a string into the UI; client sends it to the server over socket; server decodes, validates schema + size caps, and replaces current state atomically on success; broadcasts new snapshot to all viewers. On failure, returns an error message and leaves state unchanged.
- Validation: base64 must decode to JSON within a size cap (e.g. ≤ ~1 MB), `version` must be supported, every character's cell and team must be valid, image data URLs must match the expected format/size caps, currentTurn must be "red" | "blue" | null, log entries must have a known kind and bounded length. Anything else → reject with a clear error.
- The session key is deliberately excluded from exports: importing state does not grant or restore host identity; the host re-enters their key as usual after an import (or if they're already authenticated, nothing changes). *(Confirm this exclusion — alternative: include it so a fresh server can be resumed exactly. Flagging because including secrets in a copyable string is risky.)*

## 9. HTTP layer (Express)

- Serves `public/` static files.
- Health check route (e.g. `GET /healthz` → 200 JSON) for Render's health checks and uptime monitoring.
- No other REST endpoints needed — export/import happens over socket events to keep a single channel and avoid duplicating logic in two places. *(Confirm this vs exposing HTTP POST endpoints; either works, but one path is simpler.)*

## 10. File-by-file implementation order (after plan approval)

1. `shared/constants.js` — grid labels, cell id format, event names.
2. `src/game/grid.js` — pure constants + cell helpers (parse/validate cell ids; left/right zone labels for display only).
3. `src/game/state.js` — in-memory state (characters incl. team + images, keg, currentTurn, bounded log), validation of host actions, D6 roll generation, snapshot serialization. Pure module, no I/O.
4. `src/import-export/snapshot.js` — base64 encode/decode + schema validation. Pure module.
5. `src/net/socket.js` — socket.io wiring: session key flow, host role, event handlers calling into state.js, broadcasts to viewers.
6. `src/http/routes.js` + `src/server.js` — Express static serving + health check; wire everything together; read `PORT` from env.
7. `public/index.html` + `css/style.css` — grid layout (3 rows x 8 cols), left-half red zone / right-half blue zone styling, thick per-character team borders with glow for the active turn's team, keg layer on top, host controls vs guest view, player CRUD panel, dice button, import/export panel, auto-updating log at the bottom.
8. `public/js/client.js` — rendering from snapshots (incl. glowing active-turn borders and the bottom log), drag & drop with snap-to-grid, image downscale before upload, session key prompt flow, player CRUD form handling, dice roll button, export copy-out / import paste-in UI.
9. Manual end-to-end test: host join → add player via CRUD (name + portrait + team) → move around grid → keg over portraits → set turn to red/blue and confirm glow → roll D6 and confirm log entry → refresh as host (re-enter key) → guest view sync → export string → clear state → import string → verify identical board, turn, and log.
10. Update README + AGENTS.md files to reflect what was built; remove placeholder TODO comments.

## 11. Open questions for the owner (please answer before implementation)

1. Team assignment — RESOLVED: explicit per-character team with thick red/blue border; placement is independent of team. New questions below.
2. May a portrait be placed on the opposite half from its assigned team (e.g. red in blue zone)? Proposed: yes, allowed — zones are visual only. Confirm?
3. One character per cell (reject drops onto occupied cells) vs allowing stacking — confirm? Keg exempt either way.
4. Session key: excluded from exports (my proposal) vs included so a fresh server can be resumed exactly?
5. Host disconnect behavior: host role persists in-memory for the session (key still valid on reconnect within same process) — confirm, or should hosting end immediately on disconnect?
6. Wrong/missing key on refresh: reject and treat as guest (my proposal) vs hard deny with no access at all?
7. Image downscale target: ~128px max dimension, JPEG quality ~0.8 (PNG if transparency needed) — confirm or pick different numbers?
8. Export/import over socket events only (my proposal) vs also exposing HTTP endpoints?
9. Should guests be able to see the export string at all? Proposed: no — host-only UI, server enforces it. Confirm?
10. Log contents: moves + dice rolls are required; should player CRUD actions (add/update/remove) and turn changes also be logged? Proposed yes — flagged for confirmation. Also confirm the bounded cap (proposed last 100 entries).
11. currentTurn exported with state (my proposal, so a fresh import restores which team's turn it is) vs excluded? Confirm?
12. Anything else you want in scope or out of scope before I hand this to the implementing agent?
