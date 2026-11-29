# public/ — browser client (static assets)

Static files served by Express. No build step; plain HTML/CSS/JS loaded directly by the browser.

- `index.html` — page shell: grid rendering area, host controls vs viewer read-only view, import/export UI. Placeholder.
- `css/style.css` — styling for the grid and panels. Placeholder.
- `js/client.js` — browser logic: renders state from server broadcasts, sends host actions over socket.io, handles base64 export/import copy-in/copy-out. Placeholder.

Rules: viewers must never be able to mutate state from the client — all mutations go through the server and are validated there. Keep event names in sync with `shared/constants.js`. No frameworks; plain JS unless the plan changes that decision.
