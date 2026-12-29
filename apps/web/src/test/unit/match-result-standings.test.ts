import {describe, expect, it} from 'vitest';
import {MatchStatus} from '../../services/game-engine.ts';
import type {MatchState} from '../../services/game-engine.ts';
import {
  formatMatchPoints,
  matchStandingRows,
} from '../../features/match-result/standings.ts';

const players = [
  {id: 'p1', name: 'Ada'},
  {id: 'p2', name: 'Tunde'},
];

describe('matchStandingRows', () => {
  it('lists the engine winner first even with a lower score', () => {
    const match: MatchState = {
      players,
      scores: {p1: 4, p2: 6},
      roundsToPlay: 3,
      roundsPlayed: 4,
      status: MatchStatus.Completed,
      winnerId: 'p1',
      suddenDeath: true,
      recordedRoundInstanceIds: new Set(),
    };

    const rows = matchStandingRows(match);

    expect(rows[0]?.player.id).toBe('p1');
    expect(rows[0]?.rank).toBe(1);
    expect(rows[1]?.points).toBe(6);
    expect(rows[1]?.rank).toBe(2);
  });

  it('ranks by score when there is no winner id', () => {
    const match: MatchState = {
      players,
      scores: {p1: 2, p2: 5},
      roundsToPlay: 3,
      roundsPlayed: 3,
      status: MatchStatus.Active,
      winnerId: null,
      suddenDeath: false,
      recordedRoundInstanceIds: new Set(),
    };

    const rows = matchStandingRows(match);

    expect(rows[0]?.player.id).toBe('p2');
    expect(rows[0]?.rank).toBe(1);
  });
});

describe('formatMatchPoints', () => {
  it('formats cumulative totals without a sign', () => {
    expect(formatMatchPoints(1)).toBe('1 pt');
    expect(formatMatchPoints(6)).toBe('6 pts');
  });
});