import {describe, expect, it} from 'vitest';
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  type SetupPlayer,
} from '../../features/game-setup/setup-types.ts';
import {validatePlayerSetup} from '../../features/player-setup/setup-validation.ts';

function players(count: number, names?: string[]): SetupPlayer[] {
  return Array.from({length: count}, (_, index) => ({
    id: `player-${index + 1}`,
    name: names?.[index] ?? `Player ${index + 1}`,
  }));
}

describe('validatePlayerSetup', () => {
  it('accepts valid player names within the supported count', () => {
    const result = validatePlayerSetup(players(MIN_PLAYERS));
    expect(result).toEqual({
      valid: true,
      countError: null,
      nameErrors: {},
    });
  });

  it('rejects empty or whitespace-only names', () => {
    const result = validatePlayerSetup([
      {id: 'a', name: ''},
      {id: 'b', name: '   '},
    ]);

    expect(result.valid).toBe(false);
    expect(result.countError).toBeNull();
    expect(result.nameErrors).toEqual({
      a: 'Enter a player name.',
      b: 'Enter a player name.',
    });
  });

  it('rejects player counts outside 2–6', () => {
    const tooFew = validatePlayerSetup(players(MIN_PLAYERS - 1));
    expect(tooFew.valid).toBe(false);
    expect(tooFew.countError).toBe(
      `Add between ${MIN_PLAYERS} and ${MAX_PLAYERS} players.`,
    );

    const tooMany = validatePlayerSetup(players(MAX_PLAYERS + 1));
    expect(tooMany.valid).toBe(false);
    expect(tooMany.countError).toBe(
      `Add between ${MIN_PLAYERS} and ${MAX_PLAYERS} players.`,
    );
  });
});