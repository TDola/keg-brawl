// src/game/state.ts — in-memory game state and host-action validation.
// Pure module: no I/O, no socket code. See PLAN.md §4 (state model) and §7 (interactions & sync model).
//
// Host actions are validated here before being applied or broadcast; every method either
// returns a fresh copy of the affected data or throws StateError with a clear message —
// the caller (socket layer) decides how to surface failures to the host.
import { isValidCellId } from './grid.ts';
import type { Team } from '../../shared/constants.ts';

export const STATE_VERSION = 1;
export const MAX_LOG_ENTRIES = 100;

// Sanity bound on display names — not specified in PLAN.md, added so a hostile or buggy
// client cannot push an unbounded string into every broadcast. Flagged to the owner.
export const LABEL_MAX_LENGTH = 80; // exported so the import path (snapshot.ts) reuses the same bound

const DEFAULT_KEG_CELL = 'E2'; // matches PLAN.md §4 sketch and the sample board

export interface Character {
  id: string;
  label?: string; // optional display name — omitted when absent/cleared
  cell: string; // valid grid cell id, e.g. "C2"
  team: Team | null; // explicit host assignment; drives the thick border (null = no border)
  image: string; // low-res data URL (data:image/*;base64,...) — see PLAN.md §6
}

export interface LogEntry {
  id: string;
  ts: string; // ISO timestamp
  kind: 'move' | 'dice';
  message: string;
}

// Viewers-safe serialization of the full state — deliberately excludes hostSessionKey.
export interface Snapshot {
  version: number;
  characters: Character[];
  keg: { cell: string };
  currentTurn: Team | null;
  log: LogEntry[]; // bounded tail, oldest first (newest last)
}

export interface AddCharacterInput {
  label?: unknown; // optional display name — trimmed; omitted/empty → unnamed character
  image?: unknown; // required data URL — must match /^data:image\//
  cell?: unknown; // required valid grid cell id, unoccupied by another character
  team?: unknown; // optional 'red' | 'blue' | null (absent → unassigned)
}

export interface UpdateCharacterInput {
  label?: unknown; // absent → unchanged; string → trimmed (empty clears the label)
  image?: unknown; // absent → unchanged; must be a valid data URL if provided (cannot be cleared)
  team?: unknown; // absent → unchanged; 'red' | 'blue' sets it; null clears to unassigned
}

export class StateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StateError';
  }
}

function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID()}`;
}

// Game dice are not security-sensitive — Math.random is fine here (no cryptographic need).
function rollD6(): number {
  return Math.floor(Math.random() * 6) + 1;
}

export const IMAGE_URL_PATTERN = /^data:image\/[a-z0-9.+-]+;base64,/i; // exported so the import path (snapshot.ts) reuses the same format check

export class GameState {
  private characters: Character[] = [];
  private kegCell = DEFAULT_KEG_CELL;
  private currentTurnValue: Team | null = null;
  private logEntries: LogEntry[] = [];
  // In-memory only — never written to disk, never included in exports or broadcasts.
  private hostKey: string | null = null;

  // --- session key (in memory only) -------------------------------------------

  hasHostSession(): boolean {
    return this.hostKey !== null;
  }

  /** Set the host session key on first join. Throws if a session already exists — only the first joiner becomes host (PLAN.md §5). */
  setHostSessionKey(key: unknown): void {
    if (this.hostKey !== null) {
      throw new StateError('A host session already exists — only the first joiner becomes host');
    }
    if (typeof key !== 'string' || !key.trim()) {
      throw new StateError('Session key must be a non-empty string');
    }
    this.hostKey = key.trim();
  }

  /** True if `candidate` matches the stored host session key (after trimming). Never exposes the key itself. */
  checkHostKey(candidate: unknown): boolean {
    if (this.hostKey === null || typeof candidate !== 'string') {
return false;
}
    const trimmed = candidate.trim();
    return trimmed.length > 0 && trimmed === this.hostKey;
  }

  /** Clear the host session key (auto-wipe after 15 minutes of host absence — PLAN.md §5 #4). Game state is NOT touched here; callers pair this with resetSession() for a full wipe. */
  clearHostSession(): void {
    this.hostKey = null;
  }

  // --- read-only views (copies — callers must not mutate internal state) --------

  getCharacters(): Character[] {
    return structuredClone(this.characters);
  }

  getKegCell(): string {
    return this.kegCell;
  }

  getCurrentTurn(): Team | null {
    return this.currentTurnValue;
  }

  getLog(): LogEntry[] {
    return structuredClone(this.logEntries);
  }

  /** Viewers-safe serialization — never includes hostSessionKey (PLAN.md §4/§8). */
  snapshot(): Snapshot {
    return structuredClone({
      version: STATE_VERSION,
      characters: this.characters,
      keg: { cell: this.kegCell },
      currentTurn: this.currentTurnValue,
      log: this.logEntries,
    });
  }

  // --- host actions -------------------------------------------------------------

  addCharacter(input: AddCharacterInput = {}): Character {
    if (typeof input !== 'object' || input === null) {
      throw new StateError('player:add requires an object payload');
    }
    const cell = requireCell(input.cell, 'cell is required — expected a valid grid cell id like "C2"');
    this.assertCellFree(cell);
    const image = requireImage(input.image);
    let team: Team | null = null;
    if (input.team !== undefined) {
      if (input.team === 'red' || input.team === 'blue') {
team = input.team;
} else if (input.team === null) {
team = null;
} else {
throw new StateError(`team must be "red", "blue" or null — got ${JSON.stringify(input.team)}`);
}
    }
    const label = normalizeLabel(input.label); // undefined → unnamed character
    const character: Character = { id: newId('char'), cell, team, image };
    if (label !== undefined) {
character.label = label;
}
    this.characters.push(character);
    return structuredClone(character);
  }

  updateCharacter(id: unknown, input: UpdateCharacterInput = {}): Character {
    const character = this.findCharacter(id);
    if (typeof input !== 'object' || input === null) {
      throw new StateError('player:update requires an object payload');
    }
    let provided = 0;
    if (input.label !== undefined) {
      provided++;
      const label = normalizeLabel(input.label); // empty → clears the label
      if (label === undefined) {
delete character.label;
} else {
character.label = label;
}
    }
    if (input.image !== undefined) {
      provided++;
      character.image = requireImage(input.image); // required when provided — cannot be cleared
    }
    if (input.team !== undefined) {
      provided++;
      if (input.team === 'red' || input.team === 'blue') {
character.team = input.team;
} else if (input.team === null) {
character.team = null;
} else {
throw new StateError(`team must be "red", "blue" or null — got ${JSON.stringify(input.team)}`);
}
    }
    if (provided === 0) {
      throw new StateError('player:update requires at least one of label, image or team');
    }
    return structuredClone(character);
  }

  removeCharacter(id: unknown): void {
    const character = this.findCharacter(id);
    this.characters = this.characters.filter(c => c.id !== character.id);
  }

  moveCharacter(id: unknown, cell: unknown): Character {
    const character = this.findCharacter(id);
    const targetCell = requireCell(cell, 'cell is required — expected a valid grid cell id like "C2"');
    if (targetCell === character.cell) {
return structuredClone(character);
} // no-op: nothing changed, no log entry
    this.assertCellFree(targetCell, character.id);
    character.cell = targetCell;
    this.appendLog('move', `${nameOf(character)} moved to ${targetCell}`);
    return structuredClone(character);
  }

  /** Keg is exempt from occupancy — it may overlap anything (PLAN.md §4/§7). */
  moveKeg(cell: unknown): string {
    const targetCell = requireCell(cell, 'keg cell is required — expected a valid grid cell id like "C2"');
    if (targetCell === this.kegCell) {
return this.kegCell;
} // no-op: nothing changed, no log entry
    this.kegCell = targetCell;
    this.appendLog('move', `Keg moved to ${targetCell}`);
    return this.kegCell;
  }

  setTurn(team: unknown): Team | null {
    if (team === 'red' || team === 'blue') {
this.currentTurnValue = team;
} else if (team === null) {
this.currentTurnValue = null;
} else {
throw new StateError(`turn must be "red", "blue" or null — got ${JSON.stringify(team)}`);
}
    return this.currentTurnValue;
  }

  /** Full reset of board + portraits + keg + currentTurn + log (PLAN.md §5/§12 #14). Host identity and key persist — no re-entry needed. */
  resetSession(): void {
    this.characters = [];
    this.kegCell = DEFAULT_KEG_CELL;
    this.currentTurnValue = null;
    this.logEntries = [];
  }

  /**
   * Atomically replace the entire game state with a validated snapshot (PLAN.md §8 — import creates a new session from the old).
   * The caller must pass a fully-validated Snapshot (e.g. from decodeSnapshot in src/import-export/snapshot.ts); this method performs only a light structural guard and then replaces internal state wholesale, so either everything is applied or nothing is. Host identity and key are NOT touched — the importer keeps whatever session they already have.
   */
  importSnapshot(snapshot: Snapshot): void {
    if (typeof snapshot !== 'object' || snapshot === null || Array.isArray(snapshot)) {
      throw new StateError('snapshot must be an object');
    }
    const s = snapshot as unknown as Record<string, unknown>;
    if (s.version !== STATE_VERSION) {
      throw new StateError(`unsupported snapshot version: ${JSON.stringify(s.version)} — expected ${STATE_VERSION}`);
    }
    if (!Array.isArray(s.characters) || !Array.isArray(s.log)) {
      throw new StateError('snapshot must contain characters and log arrays');
    }
    const keg = s.keg as Record<string, unknown> | null | undefined;
    if (typeof keg !== 'object' || keg === null || typeof keg.cell !== 'string' || !isValidCellId(keg.cell)) {
      throw new StateError('snapshot.keg must be an object with a valid cell id');
    }
    const turn = s.currentTurn;
    if (turn !== 'red' && turn !== 'blue' && turn !== null) {
      throw new StateError(`snapshot.currentTurn must be "red", "blue" or null — got ${JSON.stringify(turn)}`);
    }
    this.characters = structuredClone(s.characters as Character[]);
    this.kegCell = keg.cell;
    this.currentTurnValue = turn;
    this.logEntries = structuredClone(s.log as LogEntry[]);
  }

  /** Server generates the D6 result (1–6) — never client-supplied (PLAN.md §7). Appends a log entry. */
  rollDice(): { value: number; entry: LogEntry } {
    const value = rollD6();
    const entry = this.appendLog('dice', `Dice roll: ${value}`);
    return { value, entry };
  }

  // --- internals -----------------------------------------------------------------

  private findCharacter(id: unknown): Character {
    if (typeof id !== 'string' || !id) {
throw new StateError('character id must be a non-empty string');
}
    const character = this.characters.find(c => c.id === id);
    if (!character) {
throw new StateError(`character not found: ${id}`);
}
    return character; // internal reference — never returned directly to callers
  }

  private assertCellFree(cell: string, excludeId?: string): void {
    const occupant = this.characters.find(c => c.cell === cell && c.id !== excludeId);
    if (occupant) {
throw new StateError(`cell ${cell} is already occupied by "${nameOf(occupant)}" — one character per cell`);
}
  }

  private appendLog(kind: 'move' | 'dice', message: string): LogEntry {
    const entry: LogEntry = { id: newId('log'), ts: new Date().toISOString(), kind, message };
    this.logEntries.push(entry);
    if (this.logEntries.length > MAX_LOG_ENTRIES) {
      this.logEntries = this.logEntries.slice(-MAX_LOG_ENTRIES); // keep the newest entries
    }
    return structuredClone(entry);
  }
}

function nameOf(character: Character): string {
  return character.label ?? character.id;
}

function requireCell(value: unknown, requiredMessage: string): string {
  if (typeof value !== 'string' || !isValidCellId(value)) {
throw new StateError(requiredMessage);
}
  return value;
}

function normalizeLabel(value: unknown): string | undefined {
  if (value === undefined) {
return undefined;
} // absent → unnamed/unchanged
  if (typeof value !== 'string') {
throw new StateError(`label must be a string — got ${JSON.stringify(value)}`);
}
  const trimmed = value.trim();
  if (!trimmed) {
return undefined;
} // empty → unnamed/cleared
  if (trimmed.length > LABEL_MAX_LENGTH) {
    throw new StateError(`label is too long — max ${LABEL_MAX_LENGTH} characters`);
  }
  return trimmed;
}

function requireImage(value: unknown): string {
  if (typeof value !== 'string' || !IMAGE_URL_PATTERN.test(value)) {
    throw new StateError('image must be a data:image/* URL');
  }
  return value;
}
