import {useEffect} from 'react';
import {useOnlineMatch} from './useOnlineMatch.ts';

const DEFAULT_POLL_MS = 2500;

export type UseOnlineSessionSyncOptions = {
  enabled: boolean;
  pollMs?: number;
};

/**
 * Polls authoritative session state while `enabled` (e.g. on online match routes).
 */
export function useOnlineSessionSync({
  enabled,
  pollMs = DEFAULT_POLL_MS,
}: UseOnlineSessionSyncOptions): void {
  const {sessionId, bootstrapStatus, refreshSession} = useOnlineMatch();

  useEffect(() => {
    if (!enabled || !sessionId || bootstrapStatus !== 'ready') {
      return;
    }

    function tick() {
      if (document.hidden) {
        return;
      }
      void refreshSession();
    }

    void refreshSession();
    const id = window.setInterval(tick, pollMs);
    return () => window.clearInterval(id);
  }, [bootstrapStatus, enabled, pollMs, refreshSession, sessionId]);
}