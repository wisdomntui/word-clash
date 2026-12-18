import {MatchStatus} from '../enums.ts';
import type {Player} from '../game-types.ts';
import type {MatchState} from './match-types.ts';

export interface CreateMatchInput {
  players: Player[];
  roundsToPlay: number;
}

export function createMatch({
  players,
  roundsToPlay,
}: CreateMatchInput): MatchState {
  if (players.length < 2 || players.length > 6) {
    throw new Error('A match requires between 2 and 6 players.');
  }

  if (!Number.isInteger(roundsToPlay) || roundsToPlay < 1) {
    throw new Error('The number of rounds must be a positive integer.');
  }

  if (players.some((player) => !player.id.trim() || !player.name.trim())) {
    throw new Error('Every player must have an ID and a name.');
  }

  const playerIds = players.map((player) => player.id);

  if (new Set(playerIds).size !== playerIds.length) {
    throw new Error('Player IDs must be unique.');
  }

  return {
    players: players.map((player) => ({...player})),
    scores: Object.fromEntries(players.map((player) => [player.id, 0])),
    roundsToPlay,
    roundsPlayed: 0,
    status: MatchStatus.Active,
    winnerId: null,
    suddenDeath: false,
    recordedRoundInstanceIds: new Set(),
  };
}
