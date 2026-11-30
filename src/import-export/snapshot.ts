// src/import-export/snapshot.ts — base64 encode/decode of the full game state + schema validation.
// Pure module: no I/O, no Express/socket imports (see AGENTS.md folder map). The session key is
// deliberately excluded from exports by design — see PLAN.md §8. Atomicity on import is handled
// by the caller (the socket layer applies a validated snapshot or leaves state unchanged).
import { STATE_VERSION, MAX_LOG_ENTRIES, LABEL_MAX_LENGTH, IMAGE_URL_PATTERN, StateError } from '../game/state.ts';
import type { Snapshot, Character, LogEntry } from '../game/state.ts';
import { isValidCellId } from '../game/grid.ts';

// Sanity bounds — not specified in PLAN.md §8; added so a hostile or buggy paste cannot push an
// unbounded string into memory (same spirit as LABEL_MAX_LENGTH in state.ts). Flagged to the owner.
const MAX_INPUT_LENGTH = 6_000_000; // chars of base64 text (~4.5 MB decoded JSON — images are low-res data URLs)
const MAX_MESSAGE_LENGTH = 200;

/** Encode a viewers-safe snapshot to a single base64 string (UTF-8 → base64, PLAN.md §8). */
export function encodeSnapshot(snapshot: Snapshot): string {
  const validated = validateSnapshot(snapshot, 'snapshot'); // never produce garbage from an invalid state
  return Buffer.from(JSON.stringify(validated), 'utf8').toString('base64');
}

/** Decode + validate a pasted base64 string back into a snapshot (PLAN.md §8). */
export function decodeSnapshot(encoded: unknown): Snapshot {
  if (typeof encoded !== 'string' || !encoded.trim()) {
    throw new StateError('snapshot must be a non-empty base64 string');
  }
  const compact = encoded.replace(/\s+/g, ''); // tolerate pasted strings with line breaks
  if (compact.length > MAX_INPUT_LENGTH) {
    throw new StateError(`snapshot is too large — max ${MAX_INPUT_LENGTH} characters of base64 text`);
  }
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(compact) || compact.length % 4 !== 0) {
    throw new StateError('snapshot is not valid base64 — expected a single line of base64 text');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(compact, 'base64').toString('utf8'));
  } catch {
    throw new StateError('snapshot does not decode to valid JSON — the string is corrupt or was not produced by this app');
  }

  return validateSnapshot(parsed, 'snapshot');
}

// --- validation (shared by encode and decode) -----------------------------------

function validateSnapshot(value: unknown, context: string): Snapshot {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new StateError(`${context} must be an object`);
  }
  const obj = value as Record<string, unknown>;

  // version — supported versions only (PLAN.md §8)
  if (obj.version !== STATE_VERSION) {
    throw new StateError(`unsupported snapshot version: ${preview(obj.version)} — expected ${STATE_VERSION}`);
  }

  // characters — array, each entry validated below
  const rawCharacters = obj.characters;
  if (!Array.isArray(rawCharacters)) {
    throw new StateError('snapshot.characters must be an array');
  }
  const characters = rawCharacters.map((entry, i) => validateCharacter(entry, `characters[${i}]`));

  // keg — object with a valid cell id
  if (typeof obj.keg !== 'object' || obj.keg === null || Array.isArray(obj.keg)) {
    throw new StateError('snapshot.keg must be an object with a cell');
  }
  const kegCell = (obj.keg as Record<string, unknown>).cell;
  if (typeof kegCell !== 'string' || !isValidCellId(kegCell)) {
    throw new StateError(`snapshot.keg.cell must be a valid grid cell id — got ${preview(kegCell)}`);
  }

  // currentTurn — required, red | blue | null (PLAN.md §8)
  const turn = obj.currentTurn;
  if (turn !== 'red' && turn !== 'blue' && turn !== null) {
    throw new StateError(`snapshot.currentTurn must be "red", "blue" or null — got ${preview(turn)}`);
  }

  // log — bounded tail of moves + dice rolls (PLAN.md §7/§8)
  const rawLog = obj.log;
  if (!Array.isArray(rawLog)) {
    throw new StateError('snapshot.log must be an array');
  }
  if (rawLog.length > MAX_LOG_ENTRIES) {
    throw new StateError(`snapshot.log is bounded to ${MAX_LOG_ENTRIES} entries — got ${rawLog.length}`);
  }
  const log = rawLog.map((entry, i) => validateLogEntry(entry, `log[${i}]`));

  return { version: STATE_VERSION, characters, keg: { cell: kegCell }, currentTurn: turn, log };
}

function validateCharacter(value: unknown, context: string): Character {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new StateError(`${context} must be an object`);
  }
  const obj = value as Record<string, unknown>;

  const id = obj.id;
  if (typeof id !== 'string' || !id.trim()) {
    throw new StateError(`${context}.id must be a non-empty string — got ${preview(id)}`);
  }

  const cell = obj.cell;
  if (typeof cell !== 'string' || !isValidCellId(cell)) {
    throw new StateError(`${context}.cell must be a valid grid cell id — got ${preview(cell)}`);
  }

  const image = obj.image;
  if (typeof image !== 'string' || !IMAGE_URL_PATTERN.test(image)) {
    throw new StateError(`${context}.image must be a data:image/* URL — got ${preview(image)}`);
  }

  const team = obj.team;
  if (team !== undefined && team !== null && team !== 'red' && team !== 'blue') {
    throw new StateError(`${context}.team must be "red", "blue" or null — got ${preview(team)}`);
  }

  let label: string | undefined;
  if (obj.label !== undefined) {
    const rawLabel = obj.label;
    if (typeof rawLabel !== 'string') {
      throw new StateError(`${context}.label must be a string — got ${preview(rawLabel)}`);
    }
    const trimmed = rawLabel.trim();
    // Empty-after-trim is treated as unnamed, exactly like state.ts (absent/cleared label).
    if (!trimmed) {
      label = undefined;
    } else if (trimmed.length > LABEL_MAX_LENGTH) {
      throw new StateError(`${context}.label is too long — max ${LABEL_MAX_LENGTH} characters`);
    } else {
      label = trimmed; // normalized exactly like addCharacter/updateCharacter do
    }
  }

  const character: Character = { id, cell, team: team === 'red' || team === 'blue' ? team : null, image };
  if (label !== undefined) {
    character.label = label;
  }
  return character;
}

function validateLogEntry(value: unknown, context: string): LogEntry {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new StateError(`${context} must be an object`);
  }
  const obj = value as Record<string, unknown>;

  const id = obj.id;
  if (typeof id !== 'string' || !id.trim()) {
    throw new StateError(`${context}.id must be a non-empty string — got ${preview(id)}`);
  }

  const ts = obj.ts;
  if (typeof ts !== 'string' || Number.isNaN(Date.parse(ts))) {
    throw new StateError(`${context}.ts must be an ISO timestamp string — got ${preview(ts)}`);
  }

  const kind = obj.kind;
  if (kind !== 'move' && kind !== 'dice') {
    throw new StateError(`${context}.kind must be "move" or "dice" — got ${preview(kind)}`);
  }

  const message = obj.message;
  if (typeof message !== 'string' || !message.trim()) {
    throw new StateError(`${context}.message must be a non-empty string — got ${preview(message)}`);
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    throw new StateError(`${context}.message is too long — max ${MAX_MESSAGE_LENGTH} characters`);
  }

  return { id, ts, kind, message };
}

// Short, safe preview of an unknown value for error messages — never dumps a huge payload into the UI.
function preview(value: unknown): string {
  let text: string;
  try {
    text = JSON.stringify(value) ?? String(value);
  } catch {
    text = String(value);
  }
  return text.length > 80 ? `${text.slice(0, 77)}...` : text;
}
