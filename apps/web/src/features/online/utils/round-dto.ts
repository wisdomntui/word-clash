import type {MatchState, RoundState} from '../../../services/game-engine.ts';
import type {MatchDto, RoundDto} from '../../../types/online-api.ts';

export function matchDtoToMatchState(match: MatchDto): MatchState {
  return {
    players: match.players,
    scores: match.scores,
    roundsToPlay: match.roundsToPlay,
    roundsPlayed: match.roundsPlayed,
    status: match.status,
    winnerId: match.winnerId,
    suddenDeath: match.suddenDeath,
    recordedRoundInstanceIds: new Set(match.recordedRoundInstanceIds),
  };
}

export function roundDtoToRoundState(round: RoundDto): RoundState {
  return {
    players: round.players,
    currentWord: round.currentWord,
    usedWords: new Set(round.usedWords),
    eliminatedPlayerIds: new Set(round.eliminatedPlayerIds),
    activePlayerIndex: round.activePlayerIndex,
    status: round.status,
    winnerId: round.winnerId,
    endReason: round.endReason,
    eliminatedPlayerOrder: round.eliminatedPlayerOrder,
  };
}