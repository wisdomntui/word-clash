import {describe, expect, it} from 'vitest';
import {createMatch} from '../match/create-match.ts';
import {MatchStatus} from '../enums.ts';

const players = [
  {id: 'p1', name: 'Ada'},
  {id: 'p2', name: 'Tunde'},
  {id: 'p3', name: 'Maya'},
];

describe('createMatch', () => {
  it('initializes scores and match state', () => {
    const match = createMatch({players, roundsToPlay: 3});

    expect(match.scores).toEqual({
      p1: 0,
      p2: 0,
      p3: 0,
    });
    expect(match.roundsPlayed).toBe(0);
    expect(match.status).toBe(MatchStatus.Active);
    expect(match.suddenDeath).toBe(false);
    expect(match.winnerId).toBeNull();
  });

  it('rejects fewer than two players', () => {
    expect(() =>
      createMatch({players: [players[0]!], roundsToPlay: 3}),
    ).toThrow();
  });

  it('rejects duplicate player IDs', () => {
    expect(() =>
      createMatch({
        players: [
          {id: 'p1', name: 'Ada'},
          {id: 'p1', name: 'Tunde'},
        ],
        roundsToPlay: 3,
      }),
    ).toThrow();
  });

  it('rejects invalid round counts', () => {
    expect(() => createMatch({players, roundsToPlay: 0})).toThrow();
    expect(() => createMatch({players, roundsToPlay: 1.5})).toThrow();
  });
});