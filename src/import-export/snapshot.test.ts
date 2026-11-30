import { describe, expect, test } from '@jest/globals';
import { encodeSnapshot, decodeSnapshot } from './snapshot.ts';
import { StateError } from '../game/state.ts';
import type { Snapshot } from '../game/state.ts';

const VALID_IMAGE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const VALID_TS = '2026-11-28T19:00:00.000Z';

function validSnapshot(): Snapshot {
  return {
    version: 1,
    characters: [
      { id: 'char_abc123', label: 'Alice', cell: 'C2', team: 'red', image: VALID_IMAGE },
      { id: 'char_def456', cell: 'H3', team: null, image: VALID_IMAGE },
    ],
    keg: { cell: 'E2' },
    currentTurn: 'red',
    log: [
      { id: 'log_1', ts: VALID_TS, kind: 'move', message: 'Alice moved to C2' },
      { id: 'log_2', ts: VALID_TS, kind: 'dice', message: 'Dice roll: 4' },
    ],
  };
}

function encode(snapshot: unknown): string {
  return Buffer.from(JSON.stringify(snapshot), 'utf8').toString('base64');
}

describe('encodeSnapshot', () => {
  test('produces a base64 string that decodes back to the same snapshot', () => {
    const snap = validSnapshot();
    const encoded = encodeSnapshot(snap);
    expect(typeof encoded).toBe('string');
    expect(encoded).toMatch(/^[A-Za-z0-9+/]+={0,2}$/);
    expect(decodeSnapshot(encoded)).toEqual(snap);
  });

  test('rejects an invalid snapshot instead of producing garbage', () => {
    const bad = validSnapshot() as unknown as Record<string, unknown>;
    bad.version = 99;
    expect(() => encodeSnapshot(bad as unknown as Snapshot)).toThrow(StateError);
  });
});

describe('decodeSnapshot — input shape', () => {
  test.each([null, undefined, '', '   ', 42])('rejects non-string or empty input %j', (input) => {
    expect(() => decodeSnapshot(input)).toThrow(/non-empty base64 string/);
  });

  test('tolerates whitespace inside the pasted string', () => {
    const encoded = encode(validSnapshot());
    const withBreaks = `${encoded.slice(0, 10)}\n${encoded.slice(10)}`;
    expect(decodeSnapshot(withBreaks)).toEqual(validSnapshot());
  });

  test('rejects oversized input before attempting to decode', () => {
    const huge = 'A'.repeat(6_000_001);
    expect(() => decodeSnapshot(huge)).toThrow(/too large/);
  });

  test.each(['!!!not-base64!!!', 'abc'])('rejects invalid base64 %j', (input) => {
    expect(() => decodeSnapshot(input)).toThrow(/not valid base64/);
  });

  test('rejects base64 that does not decode to JSON', () => {
    const encoded = Buffer.from('this is not json at all', 'utf8').toString('base64');
    expect(() => decodeSnapshot(encoded)).toThrow(/does not decode to valid JSON/);
  });
});

describe('decodeSnapshot — schema validation', () => {
  test('rejects a non-object payload', () => {
    expect(() => decodeSnapshot(encode([1, 2, 3]))).toThrow(/must be an object/);
    expect(() => decodeSnapshot(encode(null))).toThrow(/must be an object/);
  });

  test('rejects an unsupported version and previews the offending value safely', () => {
    const bad = validSnapshot() as unknown as Record<string, unknown>;
    bad.version = 'x'.repeat(200); // long enough to exercise the preview truncation branch
    let caught: unknown;
    try {
      decodeSnapshot(encode(bad));
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(StateError);
    expect(String(caught)).toContain('unsupported snapshot version');
    expect(String(caught)).not.toContain('x'.repeat(200)); // truncated, not dumped in full
  });

  test('rejects a missing or non-array characters field', () => {
    const bad = validSnapshot() as unknown as Record<string, unknown>;
    delete bad.characters;
    expect(() => decodeSnapshot(encode(bad))).toThrow(/snapshot\.characters must be an array/);
  });

  test('rejects a missing or non-object keg field', () => {
    const bad = validSnapshot() as unknown as Record<string, unknown>;
    delete bad.keg;
    expect(() => decodeSnapshot(encode(bad))).toThrow(/snapshot\.keg must be an object with a cell/);
  });

  test('rejects an invalid keg cell', () => {
    const bad = validSnapshot() as unknown as Record<string, unknown>;
    bad.keg = { cell: 'I9' };
    expect(() => decodeSnapshot(encode(bad))).toThrow(/snapshot\.keg\.cell must be a valid grid cell id/);
  });

  test('rejects an invalid currentTurn and previews it safely', () => {
    const bad = validSnapshot() as unknown as Record<string, unknown>;
    bad.currentTurn = 'green';
    expect(() => decodeSnapshot(encode(bad))).toThrow(/snapshot\.currentTurn must be "red", "blue" or null/);
  });

  test('rejects a circular currentTurn without crashing the preview helper', () => {
    // JSON can never contain a circular reference — this path is only reachable via encodeSnapshot,
    // which validates the caller-provided object directly (no serialization happens first).
    const bad = validSnapshot() as unknown as Record<string, unknown>;
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    bad.currentTurn = circular;
    expect(() => encodeSnapshot(bad as unknown as Snapshot)).toThrow(/snapshot\.currentTurn must be "red", "blue" or null/);
  });

  test('rejects a missing or non-array log field', () => {
    const bad = validSnapshot() as unknown as Record<string, unknown>;
    delete bad.log;
    expect(() => decodeSnapshot(encode(bad))).toThrow(/snapshot\.log must be an array/);
  });

  test('rejects a log longer than the bound', () => {
    const bad = validSnapshot() as unknown as Record<string, unknown>;
    bad.log = Array.from({ length: 101 }, (_, i) => ({ id: `log_${i}`, ts: VALID_TS, kind: 'dice', message: 'Dice roll: 1' }));
    expect(() => decodeSnapshot(encode(bad))).toThrow(/bounded to 100 entries/);
  });
});

describe('decodeSnapshot — character validation', () => {
  function withCharacters(characters: unknown[]): string {
    const bad = validSnapshot() as unknown as Record<string, unknown>;
    bad.characters = characters;
    return encode(bad);
  }

  test('rejects a non-object character entry', () => {
    expect(() => decodeSnapshot(withCharacters([42]))).toThrow(/characters\[0\] must be an object/);
  });

  test('rejects a missing or empty character id', () => {
    expect(() => decodeSnapshot(withCharacters([{ cell: 'C2', image: VALID_IMAGE }]))).toThrow(/characters\[0\]\.id must be a non-empty string/);
    expect(() => decodeSnapshot(withCharacters([{ id: '   ', cell: 'C2', image: VALID_IMAGE }]))).toThrow(/characters\[0\]\.id must be a non-empty string/);
  });

  test('rejects an invalid character cell', () => {
    expect(() => decodeSnapshot(withCharacters([{ id: 'char_1', cell: 'I9', image: VALID_IMAGE }]))).toThrow(/characters\[0\]\.cell must be a valid grid cell id/);
  });

  test('rejects an invalid character image', () => {
    expect(() => decodeSnapshot(withCharacters([{ id: 'char_1', cell: 'C2', image: 'not-a-url' }]))).toThrow(/characters\[0\]\.image must be a data:image\/\* URL/);
  });

  test('rejects an invalid character team', () => {
    expect(() => decodeSnapshot(withCharacters([{ id: 'char_1', cell: 'C2', image: VALID_IMAGE, team: 'green' }]))).toThrow(/characters\[0\]\.team must be "red", "blue" or null/);
  });

  test('rejects a non-string character label and an overlong one', () => {
    expect(() => decodeSnapshot(withCharacters([{ id: 'char_1', cell: 'C2', image: VALID_IMAGE, label: 42 }]))).toThrow(/characters\[0\]\.label must be a string/);
    const tooLong = 'x'.repeat(81);
    expect(() => decodeSnapshot(withCharacters([{ id: 'char_1', cell: 'C2', image: VALID_IMAGE, label: tooLong }]))).toThrow(/characters\[0\]\.label is too long/);
  });

  test('normalizes an empty-after-trim label to unnamed and trims a valid one', () => {
    const encoded = withCharacters([{ id: 'char_1', cell: 'C2', image: VALID_IMAGE, label: '   ' }]);
    expect(decodeSnapshot(encoded).characters[0]!.label).toBeUndefined();

    const trimmed = withCharacters([{ id: 'char_1', cell: 'C2', image: VALID_IMAGE, label: '  Bob  ' }]);
    expect(decodeSnapshot(trimmed).characters[0]!.label).toBe('Bob');
  });

  test('normalizes a missing team to null and keeps red/blue as-is', () => {
    const encoded = withCharacters([{ id: 'char_1', cell: 'C2', image: VALID_IMAGE }]);
    expect(decodeSnapshot(encoded).characters[0]!.team).toBeNull();

    const red = withCharacters([{ id: 'char_1', cell: 'C2', image: VALID_IMAGE, team: 'red' }]);
    expect(decodeSnapshot(red).characters[0]!.team).toBe('red');
  });
});

describe('decodeSnapshot — log entry validation', () => {
  function withLog(log: unknown[]): string {
    const bad = validSnapshot() as unknown as Record<string, unknown>;
    bad.log = log;
    return encode(bad);
  }

  test('rejects a non-object log entry', () => {
    expect(() => decodeSnapshot(withLog([42]))).toThrow(/log\[0\] must be an object/);
  });

  test('rejects a missing or empty log id', () => {
    expect(() => decodeSnapshot(withLog([{ ts: VALID_TS, kind: 'dice', message: 'Dice roll: 1' }]))).toThrow(/log\[0\]\.id must be a non-empty string/);
    expect(() => decodeSnapshot(withLog([{ id: '   ', ts: VALID_TS, kind: 'dice', message: 'Dice roll: 1' }]))).toThrow(/log\[0\]\.id must be a non-empty string/);
  });

  test('rejects an unparseable timestamp', () => {
    expect(() => decodeSnapshot(withLog([{ id: 'log_1', ts: 'not-a-date', kind: 'dice', message: 'Dice roll: 1' }]))).toThrow(/log\[0\]\.ts must be an ISO timestamp string/);
    expect(() => decodeSnapshot(withLog([{ id: 'log_1', ts: 42, kind: 'dice', message: 'Dice roll: 1' }]))).toThrow(/log\[0\]\.ts must be an ISO timestamp string/);
  });

  test('rejects an unknown log kind', () => {
    expect(() => decodeSnapshot(withLog([{ id: 'log_1', ts: VALID_TS, kind: 'turn', message: 'Turn changed' }]))).toThrow(/log\[0\]\.kind must be "move" or "dice"/);
  });

  test('rejects a missing, empty or overlong log message', () => {
    expect(() => decodeSnapshot(withLog([{ id: 'log_1', ts: VALID_TS, kind: 'dice' }]))).toThrow(/log\[0\]\.message must be a non-empty string/);
    expect(() => decodeSnapshot(withLog([{ id: 'log_1', ts: VALID_TS, kind: 'dice', message: '   ' }]))).toThrow(/log\[0\]\.message must be a non-empty string/);
    const tooLong = 'x'.repeat(201);
    expect(() => decodeSnapshot(withLog([{ id: 'log_1', ts: VALID_TS, kind: 'dice', message: tooLong }]))).toThrow(/log\[0\]\.message is too long/);
  });
});
