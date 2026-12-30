import {SessionPhase} from '../../../services/game-engine.ts';
import type {RoundDto, SessionDto} from '../../../types/online-api.ts';

export type OnlineMatchRoute =
  | '/online/start-word'
  | '/online/play'
  | '/online/round-result'
  | '/online/match-result';

export function resolvedLastCompletedRound(
  session: SessionDto,
  clientLastCompletedRound: RoundDto | null = null,
): RoundDto | null {
  return session.lastCompletedRound ?? clientLastCompletedRound;
}

/**
 * Maps authoritative session phase to the online match route clients should be on.
 * Prefers server `lastCompletedRound` so guests converge after `completeRound`.
 */
export function onlineMatchPathForSession(
  session: SessionDto,
  clientLastCompletedRound: RoundDto | null = null,
): OnlineMatchRoute {
  const lastCompletedRound = resolvedLastCompletedRound(
    session,
    clientLastCompletedRound,
  );

  if (session.phase === SessionPhase.MatchComplete) {
    return lastCompletedRound ? '/online/round-result' : '/online/match-result';
  }

  if (session.phase === SessionPhase.AwaitingRound && lastCompletedRound) {
    return '/online/round-result';
  }

  if (session.phase === SessionPhase.RoundActive && session.currentRound) {
    return '/online/play';
  }

  return '/online/start-word';
}

export function onlineMatchRouteMatchesSession(
  pathname: string,
  session: SessionDto,
  clientLastCompletedRound: RoundDto | null = null,
): boolean {
  return (
    pathname ===
    onlineMatchPathForSession(session, clientLastCompletedRound)
  );
}