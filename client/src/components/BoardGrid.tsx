// BoardGrid.tsx — renders the board from server snapshots (Task 10): portraits in cells with team borders + active-turn glow,
// and the keg always on top. Host-only HTML5 drag & drop snaps characters/keg to grid cells; guests see a read-only view.
// The client never invents truth — positions come from snapshots only (PLAN §7); drops are sent to the server which validates + re-broadcasts.
import { Fragment, useEffect, useState } from 'react';
import type { DragEvent } from 'react';
import { GRID_ROWS, GRID_COLS, GOAL_CELLS } from '../../../shared/constants.ts';
import type { Snapshot, Character } from '../lib/snapshot.ts';

// Fixed decorative "+1" markers — roleplay only, no game logic (PLAN §3). Part of the static grid rendering.
const MARKER_COLS: Record<string, string> = { B: 'red', G: 'blue' }; // column letter → marker color (decorative only)

function cellId(col: string, row: string): string {
  return `${col}${row}`; // e.g. "C2" — matches CELL_ID_PATTERN in shared/constants.ts
}

function baseCellClassName(id: string): string {
  if (id === GOAL_CELLS.red) {
    return 'cell cell--goal-red'; // A2 — red team goal
  }
  if (id === GOAL_CELLS.blue) {
    return 'cell cell--goal-blue'; // H2 — blue team goal
  }
  return 'cell';
}

function portraitClassName(character: Character, currentTurn: Snapshot['currentTurn']): string {
  const classes = ['portrait'];
  if (character.team === 'red' || character.team === 'blue') {
    classes.push(`portrait--${character.team}`); // thick team border — null stays borderless
    if (currentTurn === character.team) {
      classes.push('portrait--glowing'); // active-turn glow — unassigned characters never glow (PLAN §7)
    }
  }
  return classes.join(' ');
}

type DragPayload = { kind: 'character'; id: string } | { kind: 'keg' };

export interface BoardGridProps {
  snapshot: Snapshot | null; // may be null before the first snapshot arrives — render an empty board
  isHost: boolean; // host-only drag & drop — guests never see controls and cannot move anything (PLAN §7)
  onCharacterMove(id: string, cell: string): void; // parent emits character:move with the target cell
  onKegMove(cell: string): void; // parent emits keg:move with the target cell
}

export default function BoardGrid({ snapshot, isHost, onCharacterMove, onKegMove }: BoardGridProps) {
  const [dragOverCell, setDragOverCell] = useState<string | null>(null); // highlighted drop target (host only)
  const [draggingId, setDraggingId] = useState<string | null>(null); // character id or 'keg' — opacity feedback while dragging

  // Clear the highlight/feedback when a drag ends anywhere (drop outside cells, cancel, etc.).
  useEffect(() => {
    const clear = () => {
      setDragOverCell(null);
      setDraggingId(null);
    };
    window.addEventListener('dragend', clear);
    return () => window.removeEventListener('dragend', clear);
  }, []);

  const charactersByCell = new Map<string, Character>(); // one character per cell (keg exempt — enforced server-side)
  if (snapshot) {
    for (const c of snapshot.characters) {
      charactersByCell.set(c.cell, c);
    }
  }
  const kegCell = snapshot?.keg.cell ?? null; // null before the first snapshot — no keg rendered yet
  const currentTurn = snapshot?.currentTurn ?? null;

  function startDrag(e: DragEvent<HTMLElement>, payload: DragPayload) {
    e.dataTransfer.setData('text/plain', JSON.stringify(payload)); // readable in the drop handler (Firefox requires setData during dragstart)
    e.dataTransfer.effectAllowed = 'move';
    setDraggingId(payload.kind === 'keg' ? 'keg' : payload.id);
  }

  function handleCellDragOver(e: DragEvent<HTMLDivElement>, id: string) {
    if (!isHost) {
      return; // guests never see drop affordances — no preventDefault, no highlight
    }
    e.preventDefault(); // required to allow a drop on this cell
    setDragOverCell(id);
  }

  function handleCellDrop(e: DragEvent<HTMLDivElement>, id: string) {
    if (!isHost) {
      return; // guests never mutate — no drop affordance at all
    }
    e.preventDefault();
    setDragOverCell(null);
    setDraggingId(null);
    let payload: DragPayload | null = null;
    try {
      const parsed: unknown = JSON.parse(e.dataTransfer.getData('text/plain'));
      if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
        payload = parsed as DragPayload; // defensive — never trust the wire blindly
      }
    } catch {
      return; // not our drag payload (e.g. external file drop) — ignore silently
    }
    if (payload?.kind === 'character' && typeof payload.id === 'string' && payload.id) {
      onCharacterMove(payload.id, id); // server validates + re-broadcasts; client never applies unvalidated changes as truth
    } else if (payload?.kind === 'keg') {
      onKegMove(id);
    }
  }

  return (
    <div className={`board${isHost ? ' board--host' : ''}`} aria-label="keg-brawl grid — rows 1–3, columns A–H">
      {/* Column letters across the top */}
      <span />
      {GRID_COLS.map(col => (
        <div key={`letter-${col}`} className="col-letter" aria-hidden="true">{col}</div>
      ))}

      {/* Rows: row number down the left side, then its cells */}
      {GRID_ROWS.map(row => (
        <Fragment key={`row-${row}`}>
          <div className="row-number" aria-hidden="true">{row}</div>
          {GRID_COLS.map(col => {
            const id = cellId(col, row);
            const markerColor = MARKER_COLS[col]; // decorative only — never game logic
            const character = charactersByCell.get(id) ?? null;
            const isKegHere = kegCell === id;
            return (
              <div
                key={id}
                className={`${baseCellClassName(id)}${dragOverCell === id ? ' cell--drop-target' : ''}`}
                data-cell={id}
                onDragOver={e => handleCellDragOver(e, id)}
                onDrop={e => handleCellDrop(e, id)}
              >
                {markerColor ? <span className={`marker marker--${markerColor}`} aria-hidden="true">+1</span> : null}
                {character ? (
                  <div
                    className={`${portraitClassName(character, currentTurn)}${draggingId === character.id ? ' portrait--dragging' : ''}`}
                    draggable={isHost} // host-only drag — guests never see controls (PLAN §7)
                    onDragStart={e => startDrag(e, { kind: 'character', id: character.id })}
                  >
                    <img src={character.image} alt={character.label ?? 'Character portrait'} draggable={false} />
                  </div>
                ) : null}
                {isKegHere ? (
                  <div
                    className={`keg${draggingId === 'keg' ? ' keg--dragging' : ''}`}
                    role="img"
                    aria-label="Keg"
                    title="Keg"
                    draggable={isHost} // host-only drag — guests never see controls (PLAN §7)
                    onDragStart={e => startDrag(e, { kind: 'keg' })}
                  />
                ) : null}
              </div>
            );
          })}
        </Fragment>
      ))}
    </div>
  );
}
