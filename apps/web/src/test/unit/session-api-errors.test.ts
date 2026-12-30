import {describe, expect, it} from 'vitest';
import {ApiError} from '../../services/api-client.ts';
import {Reason} from '../../services/game-engine.ts';
import {
  mapMoveApiError,
  mapStartRoundApiError,
} from '../../features/online/utils/session-api-errors.ts';

describe('session-api-errors', () => {
  it('maps engine rejection messages for start round', () => {
    const error = new ApiError(422, 'START_ROUND_REJECTED', Reason.WORD_NOT_IN_DICTIONARY);
    expect(mapStartRoundApiError(error)).toBe(
      'That word is not in the dictionary.',
    );
  });

  it('maps host-only start round 403', () => {
    const error = new ApiError(403, 'FORBIDDEN', 'Forbidden');
    expect(mapStartRoundApiError(error)).toBe('Only the host can start a round.');
  });

  it('maps engine rejection messages for moves', () => {
    const error = new ApiError(422, 'MOVE_REJECTED', Reason.NOT_YOUR_TURN);
    expect(mapMoveApiError(error)).toBe('It is not this player’s turn.');
  });

  it('maps active-player-only move 403', () => {
    const error = new ApiError(
      403,
      'FORBIDDEN',
      'Only the active player can submit a move in an online match',
    );
    expect(mapMoveApiError(error)).toBe('You cannot perform that action.');
  });
});