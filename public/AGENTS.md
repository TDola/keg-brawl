# public/ — browser client (static assets)

Static files served by Express. No build step; plain HTML/CSS/JS loaded directly by the browser.

- `index.html` — page shell: grid rendering area (3 rows x 8 cols), thick team borders with glow for the active turn's team, keg layer on top, host controls vs guest read-only view, player CRUD panel, dice button, import/export UI, auto-updating log at the bottom. Placeholder.
- `css/style.css` — styling for the grid and panels. Placeholder.
- `js/client.js` — browser logic: renders state from server broadcasts (incl. glowing active-turn borders and the bottom log), sends host actions over socket.io (drag & drop with snap-to-grid, player CRUD, turn designation, dice roll), handles base64 export/import copy-in/copy-out. Placeholder.

Rules: viewers must never be able to mutate state from the client — all mutations go through the server and are validated there. Keep event names in sync with `shared/constants.js`. No frameworks; plain JS unless the plan changes that decision.
