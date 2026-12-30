import {createMatch} from '../match/create-match.ts';
import type {Player} from '../game-types.ts';
import {SessionPhase} from './game-session-types.ts';
import type {GameSession} from './game-session-types.ts';

export interface CreateGameSessionInput {
  players: Player[];
  roundsToPlay: number;
}

export function createGameSession({
  players,
  roundsToPlay,
}: CreateGameSessionInput): GameSession {
  return {
    match: createMatch({players, roundsToPlay}),
    phase: SessionPhase.AwaitingRound,
    currentRound: null,
    lastCompletedRound: null,
    activeRoundInstanceId: null,
    nextRoundInstanceSequence: 1,
  };
}
