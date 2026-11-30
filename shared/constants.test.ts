import { describe, expect, test } from '@jest/globals';
import { GRID_ROWS, GRID_COLS, CELL_ID_PATTERN, GOAL_CELLS, TEAMS, LOG_KINDS, EVENTS } from './constants.ts';

describe('grid labels', () => {
  test('rows are labeled 1-3 top to bottom', () => {
    expect(GRID_ROWS).toEqual(['1', '2', '3']);
  });

  test('columns are labeled A-H left to right', () => {
    expect(GRID_COLS).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']);
  });
});

describe('CELL_ID_PATTERN', () => {
  test.each(['A1', 'C2', 'H3', 'B2', 'E1'])('matches valid cell id %s', (id) => {
    expect(CELL_ID_PATTERN.test(id)).toBe(true);
  });

  test.each(['', 'I9', 'C4', 'x1', 'CC2', '12', 'A10', 'a1'])('rejects invalid cell id %j', (id) => {
    expect(CELL_ID_PATTERN.test(id)).toBe(false);
  });
});

describe('GOAL_CELLS', () => {
  test('red team goal is A2 and blue team goal is H2', () => {
    expect(GOAL_CELLS.red).toBe('A2');
    expect(GOAL_CELLS.blue).toBe('H2');
  });
});

describe('TEAMS and LOG_KINDS', () => {
  test('teams are red and blue only', () => {
    expect(TEAMS).toEqual(['red', 'blue']);
  });

  test('log kinds are move and dice only', () => {
    expect(LOG_KINDS).toEqual(['move', 'dice']);
  });
});

describe('EVENTS', () => {
  test('event names match PLAN.md §7 exactly', () => {
    expect(EVENTS).toEqual({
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
    });
  });
});
