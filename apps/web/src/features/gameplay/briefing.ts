import type {MatchState} from '../../services/game-engine.ts';

export const BRIEFING_STORAGE_KEY = 'word-clash-briefing-seen';

export function readBriefingSeen(): boolean {
  try {
    return localStorage.getItem(BRIEFING_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function persistBriefingSeen(): void {
  try {
    localStorage.setItem(BRIEFING_STORAGE_KEY, '1');
  } catch {
    /* ignore quota / private mode */
  }
}

export function needsFirstRoundBriefing(
  match: MatchState,
  briefingSeen: boolean,
): boolean {
  return !briefingSeen && !match.suddenDeath && match.roundsPlayed === 0;
}
