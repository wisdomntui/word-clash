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
  PLAYER_MISMATCH = 'Player Mismatch',
}
