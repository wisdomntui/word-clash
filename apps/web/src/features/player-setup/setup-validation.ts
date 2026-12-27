import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  type SetupPlayer,
} from '../game-setup/setup-types.ts';

export type PlayerNameErrors = Record<string, string>;

export function validatePlayerSetup(players: SetupPlayer[]): {
  valid: boolean;
  countError: string | null;
  nameErrors: PlayerNameErrors;
} {
  const nameErrors: PlayerNameErrors = {};

  for (const player of players) {
    if (player.name.trim().length === 0) {
      nameErrors[player.id] = 'Enter a player name.';
    }
  }

  let countError: string | null = null;
  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    countError = `Add between ${MIN_PLAYERS} and ${MAX_PLAYERS} players.`;
  }

  return {
    valid: countError === null && Object.keys(nameErrors).length === 0,
    countError,
    nameErrors,
  };
}
