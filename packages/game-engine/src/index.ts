export {differsByOneLetter} from './word-rules.ts';
export {hasWordBeenUsed, normalizeWord, recordWord} from './word-history.ts';
export {createWordDictionary, isDictionaryWord} from './dictionary.ts';
export type {WordDictionary} from './dictionary.ts';
export {validateMove} from './validate-move.ts';
export type {MoveValidationResult, ValidateMoveInput} from './validate-move.ts';
export {parseDictionary} from './parse-dictionary.ts';
export {createRound} from './create-round.ts';
export type {CreateRoundInput} from './create-round.ts';
export {
  getActivePlayer,
  getNextPlayerIndex,
  getRemainingPlayers,
} from './turns.ts';
export type {Player, PlayerId, RoundState} from './game-types.ts';
export {hasLegalMove} from './legal-moves.ts';
export {expireTurn, submitMove} from './round-transitions.ts';
export type {SubmitMoveResult} from './round-transitions.ts';
export {
  Reason,
  RoundEndReason,
  RoundStatus,
  MatchEndReason,
  MatchStatus,
} from './enums.ts';
export {scoreRound} from './scoring.ts';
export type {RoundScores} from './scoring.ts';
export {createMatch} from './match/create-match.ts';
export type {CreateMatchInput} from './match/create-match.ts';
export {recordRoundResult} from './match/record-round-result.ts';
export type {RecordRoundResult} from './match/record-round-result.ts';
export type {MatchState} from './match/match-types.ts';
