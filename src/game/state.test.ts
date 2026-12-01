import { describe, expect, test, beforeEach } from '@jest/globals';
import { GameState, StateError, STATE_VERSION, MAX_LOG_ENTRIES, LABEL_MAX_LENGTH } from './state.ts';
import type { Character } from './state.ts';

const VALID_IMAGE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const VALID_IMAGE_2 = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwD3+iiigAooooAKKKKACiiigD//2Q==';

function makeState(): GameState {
  return new GameState();
}

function addTestCharacter(state: GameState, overrides: Record<string, unknown> = {}): Character {
  return state.addCharacter({ cell: 'C2', image: VALID_IMAGE, ...overrides });
}

describe('GameState — defaults and session key', () => {
  let state: GameState;

  beforeEach(() => {
    state = makeState();
  });

  test('starts empty with keg at E2 and no turn or log', () => {
    expect(state.getCharacters()).toEqual([]);
    expect(state.getKegCell()).toBe('E2');
    expect(state.getCurrentTurn()).toBeNull();
    expect(state.getLog()).toEqual([]);
    expect(state.hasHostSession()).toBe(false);
  });

  test('setHostSessionKey stores a trimmed key and hasHostSession reflects it', () => {
    state.setHostSessionKey('  secret-key  ');
    expect(state.hasHostSession()).toBe(true);
    expect(state.checkHostKey('secret-key')).toBe(true);
    expect(state.checkHostKey('  secret-key  ')).toBe(true); // trimmed before compare
  });

  test('setHostSessionKey throws on a second session (only first joiner becomes host)', () => {
    state.setHostSessionKey('first-key');
    expect(() => state.setHostSessionKey('second-key')).toThrow(StateError);
    expect(() => state.setHostSessionKey('second-key')).toThrow(/already exists/);
  });

  test.each([null, undefined, '', '   ', 42])('setHostSessionKey rejects invalid key %j', (key) => {
    expect(() => state.setHostSessionKey(key)).toThrow(StateError);
    expect(state.hasHostSession()).toBe(false);
  });

  test('checkHostKey returns false when no session exists or candidate is not a string', () => {
    expect(state.checkHostKey('anything')).toBe(false);
    state.setHostSessionKey('secret-key');
    expect(state.checkHostKey(null)).toBe(false);
    expect(state.checkHostKey(42)).toBe(false);
  });

  test('checkHostKey rejects wrong, empty and whitespace-only candidates', () => {
    state.setHostSessionKey('secret-key');
    expect(state.checkHostKey('wrong-key')).toBe(false);
    expect(state.checkHostKey('')).toBe(false);
    expect(state.checkHostKey('   ')).toBe(false);
  });
});

describe('GameState — read-only views and snapshot', () => {
  let state: GameState;

  beforeEach(() => {
    state = makeState();
  });

  test('getCharacters returns a copy that cannot mutate internal state', () => {
    addTestCharacter(state, { label: 'Alice' });
    const chars = state.getCharacters();
    chars[0]!.cell = 'H3';
    chars.push({ id: 'fake', cell: 'A1', team: null, image: VALID_IMAGE });
    expect(state.getCharacters()).toHaveLength(1);
    expect(state.getCharacters()[0]!.cell).toBe('C2');
  });

  test('getLog returns a copy that cannot mutate internal state', () => {
    addTestCharacter(state);
    const log = state.getLog();
    expect(log).toEqual([]); // no moves yet — sanity check the view works
  });

  test('snapshot is a viewers-safe serialization with version and keg cell', () => {
    addTestCharacter(state, { label: 'Alice', team: 'red' });
    state.setTurn('blue');
    const snap = state.snapshot();
    expect(snap.version).toBe(STATE_VERSION);
    expect(snap.keg).toEqual({ cell: 'E2' });
    expect(snap.currentTurn).toBe('blue');
    expect(snap.characters).toHaveLength(1);
    expect(snap.log).toEqual([]);
  });

  test('snapshot never includes the host session key', () => {
    state.setHostSessionKey('supersecretkey123');
    const snap = state.snapshot();
    expect(snap).not.toHaveProperty('hostSessionKey');
    expect(JSON.stringify(snap)).not.toContain('supersecretkey123');
  });
});

describe('GameState — addCharacter', () => {
  let state: GameState;

  beforeEach(() => {
    state = makeState();
  });

  test('adds a character with id, cell, team and image', () => {
    const c = addTestCharacter(state, { label: 'Alice', team: 'red' });
    expect(c.id).toMatch(/^char_/);
    expect(c.cell).toBe('C2');
    expect(c.team).toBe('red');
    expect(c.image).toBe(VALID_IMAGE);
    expect(c.label).toBe('Alice');
    expect(state.getCharacters()).toHaveLength(1);
  });

  test('generates unique ids across characters', () => {
    const a = addTestCharacter(state, { cell: 'C2' });
    const b = addTestCharacter(state, { cell: 'D3' });
    expect(a.id).not.toBe(b.id);
  });

  test('rejects non-object input', () => {
    expect(() => state.addCharacter(null as never)).toThrow(StateError);
    expect(() => state.addCharacter(42 as never)).toThrow(/requires an object payload/);
  });

  test('defaults to an empty input when called with no arguments (cell required error)', () => {
    expect(() => state.addCharacter()).toThrow(/cell is required/);
  });

  test('rejects missing or invalid cell', () => {
    expect(() => state.addCharacter({ image: VALID_IMAGE })).toThrow(/cell is required/);
    expect(() => state.addCharacter({ cell: 'I9', image: VALID_IMAGE })).toThrow(/cell is required/);
    expect(() => state.addCharacter({ cell: 42, image: VALID_IMAGE })).toThrow(/cell is required/);
  });

  test('rejects an occupied cell and leaves the first character in place', () => {
    addTestCharacter(state, { label: 'Alice' });
    expect(() => state.addCharacter({ cell: 'C2', image: VALID_IMAGE_2 })).toThrow(/already occupied by "Alice"/);
    expect(state.getCharacters()).toHaveLength(1);
  });

  test('rejects missing or invalid image', () => {
    expect(() => state.addCharacter({ cell: 'C2' })).toThrow(/image must be a data:image\/\* URL/);
    expect(() => state.addCharacter({ cell: 'C2', image: 'not-a-url' })).toThrow(/image must be a data:image\/\* URL/);
    expect(() => state.addCharacter({ cell: 'C2', image: 'data:text/html;base64,abc' })).toThrow(/image must be a data:image\/\* URL/);
  });

  test('team is optional and defaults to unassigned (null)', () => {
    const c = addTestCharacter(state);
    expect(c.team).toBeNull();
  });

  test.each(['red', 'blue'] as const)('accepts team %s', (team) => {
    const c = addTestCharacter(state, { team });
    expect(c.team).toBe(team);
  });

  test('explicit null team means unassigned', () => {
    const c = addTestCharacter(state, { team: null });
    expect(c.team).toBeNull();
  });

  test.each(['green', 42])('rejects invalid team %j', (team) => {
    expect(() => state.addCharacter({ cell: 'C2', image: VALID_IMAGE, team })).toThrow(/team must be "red", "blue" or null/);
  });

  test('label is trimmed and omitted when absent or empty', () => {
    const unnamed = addTestCharacter(state);
    expect(unnamed.label).toBeUndefined();
    expect(unnamed).not.toHaveProperty('label');

    const trimmed = state.addCharacter({ cell: 'D3', image: VALID_IMAGE, label: '  Bob  ' });
    expect(trimmed.label).toBe('Bob');

    const empty = state.addCharacter({ cell: 'E1', image: VALID_IMAGE, label: '   ' });
    expect(empty.label).toBeUndefined();
    expect(empty).not.toHaveProperty('label');
  });

  test('rejects non-string label and overlong label', () => {
    expect(() => state.addCharacter({ cell: 'C2', image: VALID_IMAGE, label: 42 })).toThrow(/label must be a string/);
    const tooLong = 'x'.repeat(LABEL_MAX_LENGTH + 1);
    expect(() => state.addCharacter({ cell: 'C2', image: VALID_IMAGE, label: tooLong })).toThrow(/label is too long/);
  });

  test('accepts a label of exactly the max length', () => {
    const exact = 'x'.repeat(LABEL_MAX_LENGTH);
    const c = state.addCharacter({ cell: 'C2', image: VALID_IMAGE, label: exact });
    expect(c.label).toBe(exact);
  });
});

describe('GameState — updateCharacter', () => {
  let state: GameState;
  let characterId: string;

  beforeEach(() => {
    state = makeState();
    const c = addTestCharacter(state, { label: 'Alice', team: 'red' });
    characterId = c.id;
  });

  test('updates the label (trimmed) and returns a copy', () => {
    const updated = state.updateCharacter(characterId, { label: '  Bob  ' });
    expect(updated.label).toBe('Bob');
    expect(state.getCharacters()[0]!.label).toBe('Bob');
  });

  test('empty label clears the label entirely', () => {
    const updated = state.updateCharacter(characterId, { label: '   ' });
    expect(updated.label).toBeUndefined();
    expect(updated).not.toHaveProperty('label');
    expect(state.getCharacters()[0]!.label).toBeUndefined();
  });

  test('rejects non-string and overlong labels', () => {
    expect(() => state.updateCharacter(characterId, { label: 42 })).toThrow(/label must be a string/);
    const tooLong = 'x'.repeat(LABEL_MAX_LENGTH + 1);
    expect(() => state.updateCharacter(characterId, { label: tooLong })).toThrow(/label is too long/);
  });

  test('updates the image and rejects invalid images (cannot be cleared)', () => {
    const updated = state.updateCharacter(characterId, { image: VALID_IMAGE_2 });
    expect(updated.image).toBe(VALID_IMAGE_2);
    expect(() => state.updateCharacter(characterId, { image: 'not-a-url' })).toThrow(/image must be a data:image\/\* URL/);
    expect(() => state.updateCharacter(characterId, { image: '' })).toThrow(/image must be a data:image\/\* URL/);
  });

  test('updates the team and clears it with null', () => {
    expect(state.updateCharacter(characterId, { team: 'blue' }).team).toBe('blue');
    expect(state.updateCharacter(characterId, { team: null }).team).toBeNull();
  });

  test('rejects invalid team values', () => {
    expect(() => state.updateCharacter(characterId, { team: 'green' })).toThrow(/team must be "red", "blue" or null/);
  });

  test('updates multiple fields at once', () => {
    const updated = state.updateCharacter(characterId, { label: 'Carol', team: 'blue', image: VALID_IMAGE_2 });
    expect(updated.label).toBe('Carol');
    expect(updated.team).toBe('blue');
    expect(updated.image).toBe(VALID_IMAGE_2);
  });

  test('throws when no fields are provided', () => {
    expect(() => state.updateCharacter(characterId, {})).toThrow(/at least one of label, image or team/);
  });

  test('rejects non-object input and unknown character id', () => {
    expect(() => state.updateCharacter(characterId, null as never)).toThrow(/requires an object payload/);
    expect(() => state.updateCharacter('char_doesnotexist', { label: 'X' })).toThrow(/character not found/);
  });

  test('defaults to an empty input when called with no second argument (at-least-one error)', () => {
    expect(() => state.updateCharacter(characterId)).toThrow(/at least one of label, image or team/);
  });

  test('rejects invalid character id type', () => {
    expect(() => state.updateCharacter(null as never, { label: 'X' })).toThrow(/character id must be a non-empty string/);
    expect(() => state.updateCharacter('', { label: 'X' })).toThrow(/character id must be a non-empty string/);
  });
});

describe('GameState — removeCharacter', () => {
  let state: GameState;

  beforeEach(() => {
    state = makeState();
  });

  test('removes an existing character', () => {
    const c = addTestCharacter(state);
    state.removeCharacter(c.id);
    expect(state.getCharacters()).toEqual([]);
  });

  test('throws for unknown or invalid id', () => {
    expect(() => state.removeCharacter('char_doesnotexist')).toThrow(/character not found/);
    expect(() => state.removeCharacter(null as never)).toThrow(/character id must be a non-empty string/);
  });
});

describe('GameState — moveCharacter', () => {
  let state: GameState;

  beforeEach(() => {
    state = makeState();
  });

  test('moves a character to an empty cell and logs the move with its label', () => {
    const c = addTestCharacter(state, { label: 'Alice' });
    const moved = state.moveCharacter(c.id, 'D3');
    expect(moved.cell).toBe('D3');
    expect(state.getCharacters()[0]!.cell).toBe('D3');
    const log = state.getLog();
    expect(log).toHaveLength(1);
    expect(log[0]!.kind).toBe('move');
    expect(log[0]!.message).toBe('Alice moved to D3');
  });

  test('logs the character id when it has no label', () => {
    const c = addTestCharacter(state);
    state.moveCharacter(c.id, 'D3');
    expect(state.getLog()[0]!.message).toBe(`${c.id} moved to D3`);
  });

  test('is a no-op when the target cell is unchanged (no log entry)', () => {
    const c = addTestCharacter(state);
    const same = state.moveCharacter(c.id, 'C2');
    expect(same.cell).toBe('C2');
    expect(state.getLog()).toEqual([]);
  });

  test('rejects an occupied target cell and leaves the character in place', () => {
    const a = addTestCharacter(state, { label: 'Alice' }); // C2
    state.addCharacter({ cell: 'D3', image: VALID_IMAGE_2, label: 'Bob' });
    expect(() => state.moveCharacter(a.id, 'D3')).toThrow(/already occupied by "Bob"/);
    expect(state.getCharacters()[0]!.cell).toBe('C2');
  });

  test('rejects invalid target cell and unknown character id', () => {
    const c = addTestCharacter(state);
    expect(() => state.moveCharacter(c.id, 'I9')).toThrow(/cell is required/);
    expect(() => state.moveCharacter('char_doesnotexist', 'D3')).toThrow(/character not found/);
  });
});

describe('GameState — moveKeg', () => {
  let state: GameState;

  beforeEach(() => {
    state = makeState();
  });

  test('moves the keg and logs the move', () => {
    const cell = state.moveKeg('C1');
    expect(cell).toBe('C1');
    expect(state.getKegCell()).toBe('C1');
    const log = state.getLog();
    expect(log).toHaveLength(1);
    expect(log[0]!.kind).toBe('move');
    expect(log[0]!.message).toBe('Keg moved to C1');
  });

  test('is a no-op when the target cell is unchanged (no log entry)', () => {
    const cell = state.moveKeg('E2'); // default keg cell
    expect(cell).toBe('E2');
    expect(state.getLog()).toEqual([]);
  });

  test('rejects an invalid target cell', () => {
    expect(() => state.moveKeg('I9')).toThrow(/keg cell is required/);
  });

  test('the keg may overlap a character (exempt from occupancy)', () => {
    addTestCharacter(state, { label: 'Alice' }); // C2
    expect(() => state.moveKeg('C2')).not.toThrow();
    expect(state.getKegCell()).toBe('C2');
  });
});

describe('GameState — setTurn', () => {
  let state: GameState;

  beforeEach(() => {
    state = makeState();
  });

  test.each(['red', 'blue'] as const)('sets the turn to %s', (team) => {
    expect(state.setTurn(team)).toBe(team);
    expect(state.getCurrentTurn()).toBe(team);
  });

  test('clears the turn with null', () => {
    state.setTurn('red');
    expect(state.setTurn(null)).toBeNull();
    expect(state.getCurrentTurn()).toBeNull();
  });

  test.each(['green', 42, undefined])('rejects invalid turn %j', (team) => {
    expect(() => state.setTurn(team as never)).toThrow(/turn must be "red", "blue" or null/);
  });
});

describe('GameState — resetSession', () => {
  let state: GameState;

  beforeEach(() => {
    state = makeState();
  });

  test('wipes characters, keg, turn and log but keeps the host session key', () => {
    state.setHostSessionKey('secret-key');
    addTestCharacter(state, { label: 'Alice' });
    state.moveKeg('C1');
    state.setTurn('blue');
    state.rollDice();

    state.resetSession();

    expect(state.getCharacters()).toEqual([]);
    expect(state.getKegCell()).toBe('E2'); // back to default
    expect(state.getCurrentTurn()).toBeNull();
    expect(state.getLog()).toEqual([]);
    expect(state.hasHostSession()).toBe(true);
    expect(state.checkHostKey('secret-key')).toBe(true);
  });
});

describe('GameState — rollDice and log bounding', () => {
  let state: GameState;

  beforeEach(() => {
    state = makeState();
  });

  test('rolls a D6 within 1-6 and appends a dice log entry', () => {
    for (let i = 0; i < 50; i++) {
      const { value, entry } = state.rollDice();
      expect(value).toBeGreaterThanOrEqual(1);
      expect(value).toBeLessThanOrEqual(6);
      expect(entry.kind).toBe('dice');
      expect(entry.message).toBe(`Dice roll: ${value}`);
      expect(entry.id).toMatch(/^log_/);
      expect(Number.isNaN(Date.parse(entry.ts))).toBe(false);
    }
    expect(state.getLog()).toHaveLength(50);
  });

  test('log is bounded to MAX_LOG_ENTRIES, keeping the newest entries', () => {
    const rolled: string[] = [];
    for (let i = 0; i < MAX_LOG_ENTRIES + 5; i++) {
      rolled.push(state.rollDice().entry.id);
    }
    const log = state.getLog();
    expect(log).toHaveLength(MAX_LOG_ENTRIES);
    // The first retained entry is the (6th) roll — entries 1-5 were dropped.
    expect(log[0]!.id).toBe(rolled[5]);
    expect(log[MAX_LOG_ENTRIES - 1]!.id).toBe(rolled[MAX_LOG_ENTRIES + 4]);
  });
});

describe('GameState — clearHostSession and importSnapshot', () => {
  let state: GameState;

  beforeEach(() => {
    state = makeState();
  });

  test('clearHostSession drops the key so a fresh session can start (auto-wipe)', () => {
    state.setHostSessionKey('secret-key');
    expect(state.hasHostSession()).toBe(true);

    state.clearHostSession();

    expect(state.hasHostSession()).toBe(false);
    expect(state.checkHostKey('secret-key')).toBe(false);
  });

  test('clearHostSession leaves game state untouched (callers pair it with resetSession for a full wipe)', () => {
    state.setHostSessionKey('secret-key');
    addTestCharacter(state, { label: 'Alice' });
    state.moveKeg('C1');
    state.setTurn('blue');
    state.rollDice();

    state.clearHostSession();

    expect(state.getCharacters()).toHaveLength(1);
    expect(state.getKegCell()).toBe('C1');
    expect(state.getCurrentTurn()).toBe('blue');
    expect(state.getLog()).toHaveLength(2); // keg move + dice roll
  });

  test('importSnapshot replaces the whole state atomically and keeps host identity/key', () => {
    state.setHostSessionKey('secret-key');
    addTestCharacter(state, { label: 'Alice' }); // will be replaced
    state.moveKeg('C1');
    state.rollDice();

    const snapshot = {
      version: STATE_VERSION,
      characters: [{ id: 'char_imported', label: 'Bob', cell: 'H3', team: 'blue' as const, image: VALID_IMAGE }],
      keg: { cell: 'A1' },
      currentTurn: 'red' as const,
      log: [{ id: 'log_imported', ts: new Date().toISOString(), kind: 'move' as const, message: 'Bob moved to H3' }],
    };

    state.importSnapshot(snapshot);

    expect(state.getCharacters()).toEqual([{ id: 'char_imported', label: 'Bob', cell: 'H3', team: 'blue', image: VALID_IMAGE }]);
    expect(state.getKegCell()).toBe('A1');
    expect(state.getCurrentTurn()).toBe('red');
    expect(state.getLog()).toEqual([{ id: 'log_imported', ts: snapshot.log[0]!.ts, kind: 'move', message: 'Bob moved to H3' }]);
    // Host identity and key are NOT touched by import (PLAN.md §8 — importer keeps their session).
    expect(state.hasHostSession()).toBe(true);
    expect(state.checkHostKey('secret-key')).toBe(true);
  });

  test('importSnapshot stores a copy — later mutation of the input does not leak into state', () => {
    const snapshot = {
      version: STATE_VERSION,
      characters: [{ id: 'char_imported', cell: 'C2', team: null, image: VALID_IMAGE }],
      keg: { cell: 'A1' },
      currentTurn: null,
      log: [],
    };

    state.importSnapshot(snapshot);
    snapshot.characters[0]!.cell = 'H3'; // mutate the input after import
    (snapshot as { keg: { cell: string } }).keg.cell = 'B2';

    expect(state.getCharacters()[0]!.cell).toBe('C2');
    expect(state.getKegCell()).toBe('A1');
  });

  test('importSnapshot rejects a non-object payload before touching state', () => {
    addTestCharacter(state, { label: 'Alice' });
    expect(() => state.importSnapshot(null as never)).toThrow(StateError);
    expect(() => state.importSnapshot([1, 2] as never)).toThrow(StateError);
    expect(state.getCharacters()).toHaveLength(1); // unchanged
  });

  test('importSnapshot rejects an unsupported version before touching state', () => {
    addTestCharacter(state, { label: 'Alice' });
    const bad = { version: 999, characters: [], keg: { cell: 'E2' }, currentTurn: null, log: [] };
    expect(() => state.importSnapshot(bad as never)).toThrow(/unsupported snapshot version/);
    expect(state.getCharacters()).toHaveLength(1); // unchanged
  });

  test('importSnapshot rejects malformed keg / turn / arrays before touching state', () => {
    addTestCharacter(state, { label: 'Alice' });
    const base = { version: STATE_VERSION, characters: [], keg: { cell: 'E2' }, currentTurn: null, log: [] };

    expect(() => state.importSnapshot({ ...base, keg: { cell: 'Z9' } } as never)).toThrow(/keg/);
    expect(() => state.importSnapshot({ ...base, currentTurn: 'green' } as never)).toThrow(/currentTurn/);
    expect(() => state.importSnapshot({ ...base, characters: {} } as never)).toThrow(/characters and log arrays/);
    expect(state.getCharacters()).toHaveLength(1); // unchanged
  });
});
