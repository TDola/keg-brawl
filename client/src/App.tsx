// App.tsx — top-level component (Task 08 shell).
// Renders the static board layout from shared constants and shows a connecting state until
// the socket is wired up (Task 09) and snapshots arrive. No truth is invented client-side:
// characters, keg position and turn glow are rendered only once they come from server snapshots.
import { Fragment } from 'react';
import { GRID_ROWS, GRID_COLS, GOAL_CELLS } from '../../shared/constants.ts';

// Fixed decorative "+1" markers — roleplay only, no game logic (PLAN.md §3). Part of the static grid rendering.
const MARKER_COLS: Record<string, string> = { B: 'red', G: 'blue' }; // column letter → marker color (decorative only)

function cellId(col: string, row: string): string {
  return `${col}${row}`; // e.g. "C2" — matches CELL_ID_PATTERN in shared/constants.ts
}

function cellClassName(id: string): string {
  if (id === GOAL_CELLS.red) {
    return 'cell cell--goal-red'; // A2 — red team goal
  }
  if (id === GOAL_CELLS.blue) {
    return 'cell cell--goal-blue'; // H2 — blue team goal
  }
  return 'cell';
}

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1 className="app-title">keg-brawl</h1>
        {/* Connecting state — shown until the socket is wired (Task 09) and a snapshot arrives. */}
        <span className="status-banner" role="status">Connecting…</span>
      </header>

      <main className="board-area">
        <div className="board" aria-label="keg-brawl grid — rows 1–3, columns A–H">
          {/* Column letters across the top */}
          <span />
          {GRID_COLS.map((col) => (
            <div key={`letter-${col}`} className="col-letter" aria-hidden="true">{col}</div>
          ))}

          {/* Rows: row number down the left side, then its cells */}
          {GRID_ROWS.map((row) => (
            <Fragment key={`row-${row}`}>
              <div className="row-number" aria-hidden="true">{row}</div>
              {GRID_COLS.map((col) => {
                const id = cellId(col, row);
                const markerColor = MARKER_COLS[col]; // decorative only — never game logic
                return (
                  <div key={id} className={cellClassName(id)} data-cell={id}>
                    {markerColor ? <span className={`marker marker--${markerColor}`} aria-hidden="true">+1</span> : null}
                  </div>
                );
              })}
            </Fragment>
          ))}

          {/* Keg layer — always on top of everything (PLAN.md §4/§7). Empty until the keg is rendered from a snapshot. */}
          <div className="keg-layer" aria-hidden="true" />
        </div>
      </main>

      {/* Host controls vs guest read-only view appear once the session flow is wired (Tasks 09–12). */}
      <footer className="status-bar">
        Board shell — no live data yet. Controls are host-only; guests see a read-only view.
      </footer>
    </div>
  );
}
