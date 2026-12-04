// Snapshot shape + light structural guard for data arriving over the wire (PLAN.md §7 — render from state:snapshot events only).
// Local mirror of src/game/state.ts's Snapshot interface — the client never imports server modules (see AGENTS.md folder map), so keep this in sync with the server shape by hand.
export interface Character {
  id: string;
  label?: string; // optional display name — omitted when absent/cleared
  cell: string; // valid grid cell id, e.g. "C2"
  team: 'red' | 'blue' | null; // explicit host assignment (null = no border)
  image: string; // low-res data URL (data:image/*;base64,...) — see PLAN.md §6
}

export interface LogEntry {
  id: string;
  ts: string; // ISO timestamp
  kind: 'move' | 'dice';
  message: string;
}

export interface Snapshot {
  version: number;
  characters: Character[];
  keg: { cell: string };
  currentTurn: 'red' | 'blue' | null;
  log: LogEntry[]; // bounded tail, oldest first (newest last)
}

// Light structural guard — never invent truth client-side. Anything malformed is ignored by the caller.
export function isSnapshot(value: unknown): value is Snapshot {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const s = value as Record<string, unknown>;
  if (typeof s.version !== 'number') {
    return false;
  }
  if (!Array.isArray(s.characters)) {
    return false;
  }
  for (const c of s.characters) {
    if (typeof c !== 'object' || c === null || Array.isArray(c)) {
      return false;
    }
    const ch = c as Record<string, unknown>;
    if (typeof ch.id !== 'string' || typeof ch.cell !== 'string') {
      return false;
    }
    if (ch.team !== 'red' && ch.team !== 'blue' && ch.team !== null) {
      return false;
    }
    if (typeof ch.image !== 'string') {
      return false;
    }
  }
  const keg = s.keg as Record<string, unknown> | null | undefined;
  if (typeof keg !== 'object' || keg === null || Array.isArray(keg) || typeof keg.cell !== 'string') {
    return false;
  }
  if (s.currentTurn !== 'red' && s.currentTurn !== 'blue' && s.currentTurn !== null) {
    return false;
  }
  if (!Array.isArray(s.log)) {
    return false;
  }
  for (const e of s.log) {
    if (typeof e !== 'object' || e === null || Array.isArray(e)) {
      return false;
    }
    const le = e as Record<string, unknown>;
    if (typeof le.id !== 'string' || typeof le.ts !== 'string' || typeof le.message !== 'string') {
      return false;
    }
    if (le.kind !== 'move' && le.kind !== 'dice') {
      return false;
    }
  }
  return true;
}
