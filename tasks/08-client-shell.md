# Task 08 — Client shell (index.html, CSS, grid layout)

**Status:** pending · **Depends on:** Tasks 02–07 (server must be up to test in a browser)

## Goal
Implement the client page shell: `public/index.html`, `public/css/style.css`, `client/src/main.tsx` and `client/src/App.tsx` — enough of the board renders that you can see it in a browser before wiring up interactivity.

## Requirements (PLAN.md §10 step 8; root AGENTS.md visual reference)
- Grid layout: **3 rows x 8 columns**, all cells white except **A2 (red)** and **H2 (blue)** as team goals. Column letters A–H across the top, row numbers 1–3 down the left side.
- Fixed decorative "+1" markers: red in column B (rows 1–3), blue in column G (rows 1–3) — roleplay only, no game logic; they are part of the static grid rendering, not state. Do NOT wire them into any rules.
- Keg layer renders on top of everything at all times (z-index / draw order).
- Host controls vs guest read-only view distinction in the layout — guests never see controls.
- Render from server snapshots once connected; before that show a connecting state. Do not invent truth client-side.
- The samples/ images are illustrative only: do NOT implement portrait overflow beyond cell boundaries or any other visual detail they show without owner confirmation. Snap-to-grid placement and one character per cell (keg exempt) remain the required behavior.
- Keep JSX in `client/` only; never import client code from server code. The bundle is generated — do not edit `public/dist/bundle.js` by hand.

## Verify
- [ ] `npm run build` succeeds
- [ ] Open http://localhost:3000 in a browser if available and check the board renders (cells, goals colored, decorative markers) — or say explicitly that no browser was available and use curl instead
- [ ] `curl -I http://localhost:3000/index.html` returns 200
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes

## Stop rule
Do only this task. When done (or blocked), mark it `[x]` in `TASKS.md` and **STOP** — do not start Task 09.
