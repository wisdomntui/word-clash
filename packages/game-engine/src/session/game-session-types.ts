import type {MatchEndReason, Reason, SessionActionReason} from '../enums.ts';
import {SessionPhase} from '../enums.ts';
import type {MatchState} from '../match/match-types.ts';
import type {RoundState} from '../game-types.ts';

export {SessionPhase};

export interface GameSession {
  match: MatchState;
  phase: SessionPhase;
  currentRound: RoundState | null;
  /** Last round recorded by `completeRound`; cleared when the next round starts. */
  lastCompletedRound: RoundState | null;
  activeRoundInstanceId: string | null;
  nextRoundInstanceSequence: number;
}

export type SessionResult =
  | {accepted: true; session: GameSession}
  | {
      accepted: false;
      reason: SessionActionReason | MatchEndReason | Reason;
    };