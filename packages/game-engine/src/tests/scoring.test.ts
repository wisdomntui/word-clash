import {describe, expect, it} from 'vitest';
import {scoreRound} from '../scoring.ts';
import {RoundState} from '../game-types.ts';
import {RoundEndReason, RoundStatus} from '../enums.ts';

const players = [
  {id: 'p1', name: 'Ada'},
  {id: 'p2', name: 'Tunde'},
  {id: 'p3', name: 'Maya'},
];

function completedRound(overrides: Partial<RoundState>): RoundState {
  return {
    players,
    currentWord: 'cat',
    usedWords: new Set(['cat']),
    eliminatedPlayerIds: new Set(['p2', 'p1']),
    eliminatedPlayerOrder: ['p2', 'p1'],
    activePlayerIndex: 2,
    status: RoundStatus.Completed,
    winnerId: 'p3',
    endReason: RoundEndReason.Winner,
    ...overrides,
  };
}

describe('scoreRound', () => {
  it('awards 3 points to the winner and 1 to the runner-up', () => {
    expect(scoreRound(completedRound({}))).toEqual({
      p1: 1,
      p2: 0,
      p3: 3,
    });
  });

  it('awards no points for a stalemate', () => {
    expect(
      scoreRound(
        completedRound({
          winnerId: null,
          endReason: RoundEndReason.Stalemate,
        }),
      ),
    ).toEqual({
      p1: 0,
      p2: 0,
      p3: 0,
    });
  });

  it('awards no points for an active round', () => {
    expect(
      scoreRound(
        completedRound({
          status: RoundStatus.Active,
          winnerId: null,
          endReason: null,
        }),
      ),
    ).toEqual({
      p1: 0,
      p2: 0,
      p3: 0,
    });
  });
});
