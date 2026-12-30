import {useCallback, useEffect, useRef, useState} from 'react';
import {useOnlineMatch} from './useOnlineMatch.ts';

export type UseOnlineMatchBootstrapOptions = {
  /** When set (e.g. from `?code=` on the starting gate), bootstraps from the room code. */
  roomCode?: string;
};

export function useOnlineMatchBootstrap({
  roomCode,
}: UseOnlineMatchBootstrapOptions = {}) {
  const {
    bootstrapFromRoomCode,
    restoreFromStorage,
    bootstrapStatus,
    roomCode: currentRoomCode,
    loadError,
    session,
    lastCompletedRound,
  } = useOnlineMatch();

  const attemptRef = useRef(0);
  const [bootstrapAttempted, setBootstrapAttempted] = useState(false);

  const normalizedRequestedCode = roomCode?.trim().toUpperCase() || null;

  const alreadyReadyForRoute =
    bootstrapStatus === 'ready' &&
    Boolean(session) &&
    (normalizedRequestedCode == null ||
      normalizedRequestedCode === currentRoomCode);

  const runBootstrap = useCallback(() => {
    if (normalizedRequestedCode) {
      return bootstrapFromRoomCode(normalizedRequestedCode);
    }
    return restoreFromStorage();
  }, [bootstrapFromRoomCode, normalizedRequestedCode, restoreFromStorage]);

  useEffect(() => {
    if (alreadyReadyForRoute) {
      setBootstrapAttempted(true);
      return;
    }

    attemptRef.current += 1;
    const attempt = attemptRef.current;
    setBootstrapAttempted(false);
    void runBootstrap().finally(() => {
      if (attempt === attemptRef.current) {
        setBootstrapAttempted(true);
      }
    });
  }, [alreadyReadyForRoute, runBootstrap]);

  const retry = useCallback(() => {
    attemptRef.current += 1;
    const attempt = attemptRef.current;
    setBootstrapAttempted(false);
    void runBootstrap().finally(() => {
      if (attempt === attemptRef.current) {
        setBootstrapAttempted(true);
      }
    });
  }, [runBootstrap]);

  return {
    bootstrapStatus,
    bootstrapAttempted,
    loadError,
    session,
    lastCompletedRound,
    retry,
  };
}