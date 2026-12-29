import {describe, expect, it} from 'vitest';
import {
  MatchStatus,
  RoundEndReason,
  RoundStatus,
  type MatchState,
  type RoundState,
} from '../../services/game-engine.ts';
import {
  formatRoundPoints,
  roundResultNote,
  roundStandingRows,
} from '../../features/round-result/standings.ts';

const players = [
  {id: 'p1', name: 'Ada'},
  {id: 'p2', name: 'Tunde'},
  {id: 'p3', name: 'Maya'},
];

function completedRound(overrides: Partial<RoundState> = {}): RoundState {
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

describe('roundStandingRows', () => {
  it('orders by engine round scores and marks eliminations', () => {
    const rows = roundStandingRows(completedRound());

    expect(rows[0]?.player.id).toBe('p3');
    expect(rows[0]?.points).toBe(3);
    expect(rows[0]?.rank).toBe(1);
    expect(rows[1]?.player.id).toBe('p1');
    expect(rows[1]?.points).toBe(1);
    expect(rows[2]?.eliminated).toBe(true);
  });
});

describe('formatRoundPoints', () => {
  it('prefixes positive totals with a plus sign', () => {
    expect(formatRoundPoints(3)).toBe('+3 pts');
    expect(formatRoundPoints(0)).toBe('0 pts');
  });
});

describe('roundResultNote', () => {
  const baseMatch: MatchState = {
    players,
    scores: {p1: 3, p2: 3, p3: 0},
    roundsToPlay: 3,
    roundsPlayed: 3,
    status: MatchStatus.Active,
    winnerId: null,
    suddenDeath: true,
    recordedRoundInstanceIds: new Set(),
  };

  it('explains sudden death when scores are tied', () => {
    expect(roundResultNote(baseMatch, false, false)).toBe(
      'Scores are tied. Sudden death decides the match.',
    );
  });
});