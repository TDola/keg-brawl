// PlayerPanel.tsx — host-only player CRUD panel (Task 11): add a player (name + portrait upload + team select red | blue | none),
// update an existing player's name / portrait / team, and remove a player. Guests never see this component at all (PLAN §7).
// Mutations are sent to the server as player:add / player:update / player:remove; the server validates and re-broadcasts —
// CRUD actions are NOT logged for viewers (Task 11 spec). The client never invents truth — positions/names come from snapshots only.
import { useState } from 'react';
import type { FormEvent } from 'react';
import { GRID_ROWS, GRID_COLS } from '../../../shared/constants.ts';
import type { Character } from '../lib/snapshot.ts';
import ImageField from './ImageField.tsx';

export interface PlayerAddInput {
  label?: string; // trimmed by the server — omitted/empty means unnamed character (Task 04)
  image: string; // required data URL — downscaled client-side before it ever reaches the server (PLAN §6)
  cell: string; // required valid grid cell id, unoccupied by another character (server enforces one per cell)
  team: 'red' | 'blue' | null; // explicit host assignment — null means no border
}

export interface PlayerUpdateInput {
  label?: string; // omitted → unchanged; empty string clears the name (Task 04)
  image?: string; // omitted → unchanged; must be a data:image/* URL if provided (server validates on receipt)
  team?: 'red' | 'blue' | null; // omitted → unchanged; null means unassigned
}

export interface PlayerPanelProps {
  characters: Character[] | null; // from the latest snapshot — never invented client-side (PLAN §7). null = not yet loaded
  onAdd(input: PlayerAddInput): Promise<string | null>; // returns an error message, or null on success
  onUpdate(id: string, input: PlayerUpdateInput): Promise<string | null>; // same contract — id is the character being updated
  onRemove(id: string): Promise<string | null>; // same contract
}

const ALL_CELLS = GRID_ROWS.flatMap(row => GRID_COLS.map(col => `${col}${row}`)); // row-major order — A1..H3 (matches CELL_ID_PATTERN in shared/constants.ts)
const TEAM_OPTIONS = ['red', 'blue'] as const;
const COLLAPSE_KEY = 'keg-brawl.playersPanelCollapsed'; // UI preference only — never game state (PLAN §7 untouched)

export default function PlayerPanel({ characters, onAdd, onUpdate, onRemove }: PlayerPanelProps) {
  // --- add form state ---------------------------------------------------------
  const [addName, setAddName] = useState('');
  const [addTeam, setAddTeam] = useState<'red' | 'blue' | ''>(''); // '' = none (unassigned — no border)
  const [addCellOverride, setAddCellOverride] = useState<string | null>(null); // user-chosen cell this session — falls back to the first free cell
  const [addImage, setAddImage] = useState<string | null>(null); // downscaled data URL chosen/pasted in the add form (required)
  const [adding, setAdding] = useState(false);

  // --- edit state (one row at a time — keeps the panel simple and honest) -------
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editTeam, setEditTeam] = useState<'red' | 'blue' | ''>('');
  const [editImage, setEditImage] = useState<string | null>(null); // pending replacement — null means unchanged (never silently dropped)
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(null); // host-only feedback for rejected mutations — cleared on the next action or by dismiss

  // Collapsible body — changing players is a start-of-play activity; the host's preference persists across reloads.
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(COLLAPSE_KEY) === '1';
    } catch {
      return false; // storage unavailable (private mode etc.) — default open, never break the panel
    }
  });

  function toggleCollapsed() {
    setCollapsed(prev => {
      const next = !prev;
      try {
        window.localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0');
      } catch {
        // storage unavailable — session-only preference; the toggle still works in-memory
      }
      return next;
    });
  }

  const occupiedByCell = new Map<string, Character>(); // one character per cell (keg exempt — enforced server-side)
  if (characters) {
    for (const c of characters) {
      occupiedByCell.set(c.cell, c);
    }
  }
  const freeCells = ALL_CELLS.filter(cell => !occupiedByCell.has(cell)); // cells the host may pick for a new player
  const firstFreeCell = freeCells[0] ?? '';
  const addCell = addCellOverride && !occupiedByCell.has(addCellOverride) ? addCellOverride : firstFreeCell; // stale override (cell became occupied since the user picked it) falls back to a free cell — never invent truth

  function isOccupied(cell: string): boolean {
    return occupiedByCell.has(cell);
  }

  async function handleAddSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!addImage) {
      setError('Choose or paste a portrait first — it is required to add a player'); // honest failure, never silently swallowed
      return;
    }
    if (!addCell || isOccupied(addCell)) {
      setError('Pick a free cell for the new player'); // server would reject it anyway — surface that here too
      return;
    }
    setAdding(true);
    const err = await onAdd({ label: addName.trim() || undefined, image: addImage, cell: addCell, team: addTeam === '' ? null : addTeam }); // server trims/validates — never bypass it client-side
    setAdding(false);
    if (err) {
      setError(err); // keep the form filled so the host can fix and retry — never silently lose input
      return;
    }
    setAddName('');
    setAddTeam('');
    setAddImage(null);
    setAddCellOverride(null); // falls back to the first free cell on next render — never invent truth
  }

  function startEdit(character: Character) {
    setError(null);
    setEditingId(character.id);
    setEditName(character.label ?? ''); // unnamed characters edit as an empty name — never invent a label client-side
    setEditTeam(character.team ?? ''); // null → 'none' option (unassigned)
    setEditImage(null); // no pending replacement yet — unchanged unless the host picks/pastes one
  }

  function exitEdit() {
    setEditingId(null);
    setEditName('');
    setEditTeam('');
    setEditImage(null);
  }

  async function handleEditSubmit(e: FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const err = await onUpdate(id, { label: editName, team: editTeam === '' ? null : editTeam, ...(editImage ? { image: editImage } : {}) }); // omitted fields stay unchanged — never silently dropped
    setSaving(false);
    if (err) {
      setError(err); // keep the row in edit mode with its fields intact so the host can fix and retry
      return;
    }
    exitEdit(); // success — back to list view; the re-broadcast snapshot is the source of truth for what changed
  }

  async function handleRemove(character: Character) {
    const name = character.label ?? character.id; // honest fallback — never invent a label client-side
    if (!window.confirm(`Remove "${name}"? This cannot be undone.`)) {
      return; // host cancelled — nothing happens, no error shown
    }
    setError(null);
    const err = await onRemove(character.id);
    if (err) {
      setError(err); // keep the row visible — never silently lose it
    }
  }

  return (
    <section className="player-panel" aria-label="Player CRUD panel">
      <div className="player-panel__header">
        <h2 className="player-panel__title">Players{characters ? ` (${characters.length})` : ''}</h2>
        <button
          type="button"
          className="btn btn--ghost btn--small player-panel__toggle"
          aria-expanded={!collapsed}
          aria-controls="player-panel-body"
          onClick={toggleCollapsed}
        >
          {collapsed ? 'Expand' : 'Collapse'}
        </button>
      </div>

      {collapsed ? null : (
      <div id="player-panel-body" className="player-panel__body">
      {error ? (
        <p className="player-panel__error" role="alert">
          {error}
          <button type="button" className="action-error__dismiss" aria-label="Dismiss error" onClick={() => setError(null)}>×</button>
        </p>
      ) : null}

      {characters === null ? (
        <p className="player-panel__waiting" role="status">Waiting for board state…</p> // honest — never invent truth before the first snapshot arrives
      ) : (
        <>
          {/* --- add form -------------------------------------------------- */}
          <form className="player-panel__add" onSubmit={handleAddSubmit} aria-label="Add a player">
            <h3 className="player-panel__subtitle">Add a player</h3>
            <div className="prompt-row">
              <input
                type="text"
                className="player-panel__name"
                placeholder="Player name (optional)"
                aria-label="New player name"
                value={addName}
                onChange={e => setAddName(e.target.value)}
              />
              <select className="player-panel__team" aria-label="New player team" value={addTeam} onChange={e => setAddTeam(e.target.value as 'red' | 'blue' | '')}>
                <option value="">No team</option>
                {TEAM_OPTIONS.map(team => (
                  <option key={team} value={team}>{team === 'red' ? 'Red' : 'Blue'}</option> // explicit host assignment — null means no border
                ))}
              </select>
              <select className="player-panel__cell" aria-label="New player cell" value={addCell} onChange={e => setAddCellOverride(e.target.value)} disabled={freeCells.length === 0}>
                {ALL_CELLS.map(cell => (
                  <option key={cell} value={cell} disabled={isOccupied(cell)} title={isOccupied(cell) ? `occupied by ${occupiedByCell.get(cell)?.label ?? occupiedByCell.get(cell)?.id}` : undefined}>
                    {cell}{isOccupied(cell) ? ' (taken)' : ''}
                  </option> // server still validates occupancy on receipt — never bypass it client-side
                ))}
              </select>
            </div>
            <ImageField pendingImage={addImage} onPendingChange={setAddImage} onError={setError} />
            {freeCells.length === 0 ? (
              <p className="player-panel__hint" role="status">No free cells — remove a player first</p> // honest state, never invent truth
            ) : null}
            <div className="prompt-actions">
              <button type="submit" className="btn btn--primary" disabled={adding || freeCells.length === 0}>{adding ? 'Adding…' : 'Add player'}</button>
            </div>
          </form>

          {/* --- existing players ------------------------------------------ */}
          <ul className="player-panel__list" aria-label="Existing players">
            {characters.length === 0 ? (
              <li className="player-panel__empty">No players yet — add one above</li> // honest empty state, never invent truth
            ) : null}
            {characters.map(character => (
              <li key={character.id} className="player-panel__row">
                {editingId === character.id ? (
                  <form className="player-panel__edit" onSubmit={e => void handleEditSubmit(e, character.id)} aria-label={`Edit ${character.label ?? character.id}`}>
                    <input type="text" className="player-panel__name" placeholder="Player name (optional)" aria-label="Edit player name" value={editName} onChange={e => setEditName(e.target.value)} />
                    <select className="player-panel__team" aria-label="Edit player team" value={editTeam} onChange={e => setEditTeam(e.target.value as 'red' | 'blue' | '')}>
                      <option value="">No team</option>
                      {TEAM_OPTIONS.map(team => (
                        <option key={team} value={team}>{team === 'red' ? 'Red' : 'Blue'}</option> // explicit host assignment — null means no border
                      ))}
                    </select>
                    <ImageField pendingImage={editImage} currentImage={character.image} onPendingChange={setEditImage} onError={setError} />
                    <div className="prompt-actions">
                      <button type="submit" className="btn btn--primary btn--small" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
                      <button type="button" className="btn btn--ghost btn--small" onClick={exitEdit}>Cancel</button>
                    </div>
                  </form>
                ) : (
                  <>
                    {character.image ? <img className="player-panel__thumb" src={character.image} alt={`Portrait of ${character.label ?? character.id}`} /> : null}
                    <span className="player-panel__row-name">{character.label ?? '(unnamed)'}</span> {/* honest fallback — never invent a label client-side */}
                    <span className={`player-panel__team-badge player-panel__team-badge--${character.team ?? 'none'}`}>{character.team ? (character.team === 'red' ? 'Red' : 'Blue') : 'No team'}</span>
                    <button type="button" className="btn btn--ghost btn--small" onClick={() => startEdit(character)} aria-label={`Edit ${character.label ?? character.id}`}>Edit</button>
                    <button type="button" className="btn btn--ghost btn--small player-panel__remove" onClick={() => void handleRemove(character)} aria-label={`Remove ${character.label ?? character.id}`}>Remove</button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      </div>
      )}
    </section>
  );
}
