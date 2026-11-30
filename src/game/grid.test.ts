import { describe, expect, test } from '@jest/globals';
import { isValidCellId, parseCellId, zoneForCell, GRID_ROWS, GRID_COLS } from './grid.ts';

describe('re-exports', () => {
  test('GRID_ROWS and GRID_COLS come from shared constants', () => {
    expect(GRID_ROWS).toEqual(['1', '2', '3']);
    expect(GRID_COLS).toHaveLength(8);
  });
});

describe('isValidCellId', () => {
  test.each(['A1', 'C2', 'H3', 'B2'])('accepts valid cell id %s', (id) => {
    expect(isValidCellId(id)).toBe(true);
  });

  test.each(['', 'I9', 'C4', 'x1', 'CC2', '12', 'A10', 'a1'])('rejects invalid cell id %j', (id) => {
    expect(isValidCellId(id)).toBe(false);
  });

  test.each([null, undefined, 42, {}, [], true])('rejects non-string %j', (value) => {
    expect(isValidCellId(value)).toBe(false);
  });
});

describe('parseCellId', () => {
  test('parses a valid cell id into column and row', () => {
    expect(parseCellId('C2')).toEqual({ column: 'C', row: '2' });
    expect(parseCellId('A1')).toEqual({ column: 'A', row: '1' });
    expect(parseCellId('H3')).toEqual({ column: 'H', row: '3' });
  });

  test.each(['', 'I9', 'C4', null, undefined, 42])('returns null for invalid id %j', (id) => {
    expect(parseCellId(id)).toBeNull();
  });
});

describe('zoneForCell', () => {
  test.each(['A1', 'B2', 'C3', 'D1'])('columns A-D are left zone (%s)', (id) => {
    expect(zoneForCell(id)).toBe('left');
  });

  test.each(['E2', 'F1', 'G3', 'H2'])('columns E-H are right zone (%s)', (id) => {
    expect(zoneForCell(id)).toBe('right');
  });

  test.each(['', 'I9', null])('returns null for invalid id %j', (id) => {
    expect(zoneForCell(id)).toBeNull();
  });
});
