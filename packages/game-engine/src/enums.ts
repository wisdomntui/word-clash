// Shared reasons for move validation and move submission rejection
export enum Reason {
  EMPTY_WORD = 'Empty Word',
  INVALID_TRANSFORMATION = 'Invalid Transformation',
  WORD_ALREADY_USED = 'Word Already Used',
  WORD_NOT_IN_DICTIONARY = 'Word Not In Dictionary',
  ROUND_COMPLETED = 'Round Completed',
  NOT_YOUR_TURN = 'Not Your Turn',
}

export enum RoundStatus {
  Active = 'active',
  Completed = 'completed',
}

export enum RoundEndReason {
  Winner = 'winner',
  Stalemate = 'stalemate',
}

export enum MatchStatus {
  Active = 'active',
  Completed = 'completed',
}

export enum MatchEndReason {
  MATCH_COMPLETED = 'Match Completed',
  ROUND_NOT_COMPLETED = 'Round Not Completed',
  ROUND_ALREADY_RECORDED = 'Round Already Recorded',
  PLAYER_MISMATCH = 'Player Mismatch',
}

export enum SessionPhase {
  AwaitingRound = 'awaiting-round',
  RoundActive = 'round-active',
  MatchComplete = 'match-complete',
}

export enum SessionActionReason {
  ROUND_ALREADY_ACTIVE = 'Round Already Active',
  MATCH_ALREADY_COMPLETE = 'Match Already Complete',
  NO_ACTIVE_ROUND = 'No Active Round',
  INVALID_SESSION_STATE = 'Invalid Session State',
}
