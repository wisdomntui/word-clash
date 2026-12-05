import {RoundEndReason, RoundStatus} from './enums.ts';
import type {PlayerId, RoundState} from './game-types.ts';

export type RoundScores = Record<PlayerId, number>;

export function scoreRound(state: RoundState): RoundScores {
  const scores: RoundScores = Object.fromEntries(
    state.players.map((player) => [player.id, 0]),
  );

  if (
    state.status !== RoundStatus.Completed ||
    state.endReason !== RoundEndReason.Winner
  ) {
    return scores;
  }

  if (state.winnerId) {
    scores[state.winnerId] = 3;
  }

  const runnerUpId = state.eliminatedPlayerOrder.at(-1);

  if (runnerUpId && runnerUpId !== state.winnerId) {
    scores[runnerUpId] = 1;
  }

  return scores;
}
