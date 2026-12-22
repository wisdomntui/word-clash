export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;

export const ROUND_OPTIONS = [3, 5, 10] as const;
export const TURN_SECONDS_OPTIONS = [10, 15, 20, 30] as const;

export type RoundsToPlay = (typeof ROUND_OPTIONS)[number];
export type TurnSeconds = (typeof TURN_SECONDS_OPTIONS)[number];

export type SetupPlayer = {
  id: string;
  name: string;
};

export type PassAndPlaySetup = {
  roundsToPlay: RoundsToPlay;
  turnSeconds: TurnSeconds;
  players: SetupPlayer[];
};

export function createDefaultPlayers(): SetupPlayer[] {
  return [
    {id: 'player-1', name: 'Player 1'},
    {id: 'player-2', name: 'Player 2'},
  ];
}

export function createDefaultSetup(): PassAndPlaySetup {
  return {
    roundsToPlay: 5,
    turnSeconds: 15,
    players: createDefaultPlayers(),
  };
}
