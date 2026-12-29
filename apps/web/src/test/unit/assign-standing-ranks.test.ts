import {describe, expect, it} from 'vitest';
import {assignStandingRanks} from '../../utils/assign-standing-ranks.ts';

const ada = {id: 'p1', name: 'Ada'};
const bob = {id: 'p2', name: 'Bob'};
const maya = {id: 'p3', name: 'Maya'};

describe('assignStandingRanks', () => {
  it('assigns dense ranks when point totals differ', () => {
    const rows = assignStandingRanks([
      {player: maya, points: 3, eliminated: false},
      {player: ada, points: 1, eliminated: true},
      {player: bob, points: 0, eliminated: true},
    ]);

    expect(rows.map((r) => [r.player.id, r.rank])).toEqual([
      ['p3', 1],
      ['p1', 2],
      ['p2', 3],
    ]);
  });

  it('ties share the same rank', () => {
    const rows = assignStandingRanks([
      {player: ada, points: 2, eliminated: false},
      {player: bob, points: 2, eliminated: false},
      {player: maya, points: 0, eliminated: false},
    ]);

    expect(rows[0]?.rank).toBe(1);
    expect(rows[1]?.rank).toBe(1);
    expect(rows[2]?.rank).toBe(3);
  });
});