// Shared constants — single source of truth for grid labels, cell id format and
// socket event names. Dependency-free; imported by both server (Node) and client
// (bundled by esbuild). Keep this file free of Node/DOM APIs and non-erasable syntax.

// Grid layout: rows labeled 1–3 top to bottom, columns A–H left to right.
export const GRID_ROWS = ['1', '2', '3'] as const;
export const GRID_COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;

// Cell id format: `<column><row>` — e.g. "C2" = column C, row 2 (24 cells total).
export const CELL_ID_PATTERN = /^[A-H][1-3]$/;

// Team goals: A2 is the red team's goal cell, H2 the blue team's. All other cells are white.
export const GOAL_CELLS = { red: 'A2', blue: 'H2' } as const;

// Teams: explicit host assignment per character (null = unassigned). Never derived from position.
export const TEAMS = ['red', 'blue'] as const;
export type Team = (typeof TEAMS)[number]; // "red" | "blue"

// Log entry kinds: moves and dice rolls only — CRUD/turn changes are not logged.
export const LOG_KINDS = ['move', 'dice'] as const;
export type LogKind = (typeof LOG_KINDS)[number]; // "move" | "dice"

// Socket event names — keep in sync with src/net/socket.ts and the client bundle.
export const EVENTS = {
  HOST_JOIN: 'host:join',
  CHARACTER_MOVE: 'character:move',
  KEG_MOVE: 'keg:move',
  PLAYER_ADD: 'player:add',
  PLAYER_UPDATE: 'player:update',
  PLAYER_REMOVE: 'player:remove',
  TURN_SET: 'turn:set',
  SESSION_RESET: 'session:reset',
  DICE_ROLL: 'dice:roll',
  STATE_SNAPSHOT: 'state:snapshot',
  EXPORT_REQUEST: 'export:request',
  IMPORT_SUBMIT: 'import:submit',
} as const;
