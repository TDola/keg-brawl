// src/game/grid.ts — pure grid labels and cell-id helpers. No I/O, no state.
// Grid layout comes from shared/constants.ts (single source of truth); this module
// only derives types and adds parse/validate helpers on top of it.
import { GRID_ROWS, GRID_COLS, CELL_ID_PATTERN } from '../../shared/constants.ts';

export type GridRow = (typeof GRID_ROWS)[number]; // "1" | "2" | "3"
export type GridCol = (typeof GRID_COLS)[number]; // "A" | "B" | ... | "H"

// Re-exported so consumers can import grid labels from one place.
export { GRID_ROWS, GRID_COLS };

/** Parsed cell id: column letter + row number (e.g. { column: 'C', row: '2' }). */
export interface CellRef {
  column: GridCol;
  row: GridRow;
}

/** True if `id` is a well-formed cell id within the grid (e.g. "C2", "A1"). */
export function isValidCellId(id: unknown): id is string {
  return typeof id === 'string' && CELL_ID_PATTERN.test(id);
}

/** Parse a cell id into its parts, or null if it is not a valid grid cell id. */
export function parseCellId(id: unknown): CellRef | null {
  if (!isValidCellId(id)) {
return null;
}
  // Safe casts: the pattern guarantees [A-H][1-3], so both parts are in range.
  const column = id[0] as GridCol;
  const row = id[1] as GridRow;
  return { column, row };
}

export type GridZone = 'left' | 'right';

/**
 * Display-only left/right zone label for a cell: columns A–D are the "left" half of
 * the grid (red team's side), E–H the "right" half (blue team's side). This is purely
 * geometric and carries NO game logic — never use it for movement, validation or scoring.
 * Returns null for invalid cell ids.
 */
export function zoneForCell(id: unknown): GridZone | null {
  const parsed = parseCellId(id);
  if (!parsed) {
return null;
}
  return GRID_COLS.indexOf(parsed.column) < 4 ? 'left' : 'right';
}
