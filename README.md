# keg-brawl

A very basic online game. A single host controls a 3x8 grid (rows 1–3, columns A–H); everyone else watches from their browser and stays in sync with the host's changes. The full game state — including custom character images uploaded during play — can be exported to / imported from a single base64 string that can be copied out or pasted back in.

## Stack (planned)

- Node.js 26 (LTS 'Lithium')
- Express 5.3.0 (HTTP server + static file serving)
- socket.io 4.8.4 (realtime sync between host and viewers)
- No other runtime dependencies — keep it that way unless the plan is updated first.

## Status

Base structure only. See `PLAN.md` for the detailed implementation plan, which is still being built with the project owner before any code is written.
