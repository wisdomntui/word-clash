import {useEffect, useRef, useState} from 'react';

export type UseTurnTimerOptions = {
  durationMs: number;
  enabled: boolean;
  paused?: boolean;
  initialRemainingMs?: number;
  onExpire: () => void;
};

export type TurnTimerState = {
  remainingMs: number;
  remainingSeconds: number;
  paused: boolean;
};

function displaySeconds(remainingMs: number): number {
  if (remainingMs <= 0) {
    return 0;
  }
  return Math.ceil(remainingMs / 1_000);
}

/**
 * Presentation countdown for one turn. Expiry is reported to the caller, which
 * must send an explicit `expireSessionTurn` event. The clock pauses while the
 * document is hidden, or when `paused` is true, so a backgrounded tab or an
 * open leave dialog does not silently lose the turn.
 *
 * Mount a new timer instance for each turn (`key={turnKey}`) so remaining time
 * resets without synchronizing state in an effect.
 */
export function useTurnTimer({
  durationMs,
  enabled,
  paused: pauseRequested = false,
  initialRemainingMs,
  onExpire,
}: UseTurnTimerOptions): TurnTimerState {
  const startingMs = initialRemainingMs ?? durationMs;
  const [remainingMs, setRemainingMs] = useState(startingMs);
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(startingMs);
  const endsAtRef = useRef<number | null>(null);
  const expiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!enabled) {
      endsAtRef.current = null;
      return;
    }

    function publish(nextRemainingMs: number) {
      remainingRef.current = nextRemainingMs;
      setRemainingMs(nextRemainingMs);
    }

    function expireIfNeeded() {
      if (expiredRef.current) {
        return;
      }
      expiredRef.current = true;
      endsAtRef.current = null;
      publish(0);
      onExpireRef.current();
    }

    function pause() {
      if (endsAtRef.current != null) {
        publish(Math.max(0, endsAtRef.current - Date.now()));
        endsAtRef.current = null;
      }
      setPaused(true);
    }

    function resume() {
      if (expiredRef.current) {
        return;
      }
      if (remainingRef.current <= 0) {
        expireIfNeeded();
        return;
      }
      endsAtRef.current = Date.now() + remainingRef.current;
      setPaused(false);
    }

    function tick() {
      if (
        document.hidden ||
        pauseRequested ||
        endsAtRef.current == null ||
        expiredRef.current
      ) {
        return;
      }

      const nextRemainingMs = Math.max(0, endsAtRef.current - Date.now());
      publish(nextRemainingMs);

      if (nextRemainingMs <= 0) {
        expireIfNeeded();
      }
    }

    function handleVisibilityChange() {
      if (document.hidden || pauseRequested) {
        pause();
        return;
      }
      resume();
    }

    if (document.hidden || pauseRequested) {
      pause();
    } else {
      resume();
    }

    const intervalId = window.setInterval(tick, 200);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      pause();
    };
  }, [enabled, pauseRequested]);

  return {
    remainingMs,
    remainingSeconds: displaySeconds(remainingMs),
    paused,
  };
}
