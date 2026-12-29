export const MatchEventType = {
  SessionCreated: 'SESSION_CREATED',
  RoundStarted: 'ROUND_STARTED',
  MoveAccepted: 'MOVE_ACCEPTED',
  TurnExpired: 'TURN_EXPIRED',
  RoundCompleted: 'ROUND_COMPLETED',
} as const;

export type MatchEventType =
  (typeof MatchEventType)[keyof typeof MatchEventType];

export interface MatchEventPayload {
  [key: string]: unknown;
}