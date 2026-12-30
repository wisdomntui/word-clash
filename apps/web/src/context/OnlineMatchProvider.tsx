import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  clearStoredOnlineMatch,
  persistOnlineMatch,
  readStoredOnlineMatch,
} from '../config/online-match.ts';
import {
  mapCompleteRoundApiError,
  mapMoveApiError,
  mapSessionPollError,
  mapStartRoundApiError,
} from '../features/online/utils/session-api-errors.ts';
import {
  mergeHistoryEntry,
  reconcileWordHistory,
} from '../features/online/utils/word-history-sync.ts';
import type {WordHistoryEntry} from '../features/gameplay/word-history.ts';
import {useOnlinePlayer} from '../hooks/useOnlinePlayer.ts';
import {ApiError} from '../services/api-client.ts';
import {RoundStatus, SessionPhase} from '../services/game-engine.ts';
import type {RoomDto, RoundDto, SessionDto} from '../types/online-api.ts';
import {
  OnlineMatchContext,
  type OnlineMatchBootstrapStatus,
  type OnlineRoundActionOutcome,
  type OnlineStartRoundOutcome,
} from './OnlineMatchContext.ts';

function normalizeRoomCode(code: string): string {
  return code.trim().toUpperCase();
}

function bootstrapFailureMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 403) {
      return 'You are not in this match.';
    }
    if (error.status === 404) {
      return 'This room or match could not be found.';
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Could not load the match.';
}

function memberErrorMessage(): string {
  return 'You are not a member of this room.';
}

type PausedTurn = {
  turnKey: string;
  remainingMs: number;
};

type HistoryClock = {
  pausedAccumulatedMs: number;
  pauseStartedAtMs: number | null;
};

export function OnlineMatchProvider({children}: {children: ReactNode}) {
  const {api, player} = useOnlinePlayer();
  const bootstrapInFlight = useRef(false);
  const bootstrapPromiseRef = useRef<Promise<void> | null>(null);
  const refreshSessionPromiseRef = useRef<Promise<void> | null>(null);
  const roundStartInFlight = useRef(false);
  const roundActionInFlight = useRef(false);
  const sessionIdRef = useRef<string | null>(null);
  const sessionRef = useRef<SessionDto | null>(null);
  const activeRoundInstanceRef = useRef<string | null>(null);
  const pausedTurnRef = useRef<PausedTurn | null>(null);
  const historyClockRef = useRef<HistoryClock>({
    pausedAccumulatedMs: 0,
    pauseStartedAtMs: null,
  });

  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [room, setRoom] = useState<RoomDto | null>(null);
  const [session, setSession] = useState<SessionDto | null>(null);
  const [lastCompletedRound, setLastCompletedRound] =
    useState<RoundDto | null>(null);
  const [wordHistory, setWordHistory] = useState<WordHistoryEntry[]>([]);
  const [bootstrapStatus, setBootstrapStatus] =
    useState<OnlineMatchBootstrapStatus>('idle');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pollError, setPollError] = useState<string | null>(null);

  sessionIdRef.current = sessionId;
  sessionRef.current = session;

  const clearTurnClock = useCallback(() => {
    pausedTurnRef.current = null;
  }, []);

  const resetHistoryClock = useCallback(() => {
    historyClockRef.current = {
      pausedAccumulatedMs: 0,
      pauseStartedAtMs: null,
    };
  }, []);

  const pauseHistoryClock = useCallback(() => {
    if (historyClockRef.current.pauseStartedAtMs == null) {
      historyClockRef.current.pauseStartedAtMs = Date.now();
    }
  }, []);

  const resumeHistoryClock = useCallback(() => {
    const pauseStartedAtMs = historyClockRef.current.pauseStartedAtMs;
    if (pauseStartedAtMs == null) {
      return;
    }
    historyClockRef.current.pausedAccumulatedMs += Date.now() - pauseStartedAtMs;
    historyClockRef.current.pauseStartedAtMs = null;
  }, []);

  const historyNowMs = useCallback(() => {
    const {pausedAccumulatedMs, pauseStartedAtMs} = historyClockRef.current;
    const pausedForMs =
      pauseStartedAtMs == null ? 0 : Date.now() - pauseStartedAtMs;
    return Date.now() - pausedAccumulatedMs - pausedForMs;
  }, []);

  const savePausedTurn = useCallback(
    (turnKey: string, remainingMs: number) => {
      pausedTurnRef.current = {turnKey, remainingMs};
    },
    [],
  );

  const peekPausedTurn = useCallback((turnKey: string) => {
    const paused = pausedTurnRef.current;
    if (!paused || paused.turnKey !== turnKey) {
      return null;
    }
    return paused.remainingMs;
  }, []);

  const ingestSession = useCallback(
    (
      nextSessionId: string,
      nextSession: SessionDto,
      options?: {historyEntry?: WordHistoryEntry; resetRoundHistory?: boolean},
    ) => {
      const roundInstanceId = nextSession.activeRoundInstanceId;
      const instanceChanged =
        roundInstanceId !== activeRoundInstanceRef.current;
      if (instanceChanged) {
        activeRoundInstanceRef.current = roundInstanceId;
      }

      sessionRef.current = nextSession;
      setSessionId(nextSessionId);
      setSession(nextSession);
      setRoomCode((currentCode) => {
        if (currentCode) {
          persistOnlineMatch({roomCode: currentCode, sessionId: nextSessionId});
        }
        return currentCode;
      });

      setWordHistory((current) => {
        let base = current;
        if (instanceChanged || options?.resetRoundHistory) {
          base = reconcileWordHistory([], nextSession.currentRound);
        }

        let next = reconcileWordHistory(base, nextSession.currentRound);
        if (options?.historyEntry) {
          next = mergeHistoryEntry(next, options.historyEntry);
        }
        return next;
      });

      if (nextSession.lastCompletedRound) {
        setLastCompletedRound(nextSession.lastCompletedRound);
      } else {
        const polledRound = nextSession.currentRound;
        if (polledRound?.status === RoundStatus.Completed) {
          setLastCompletedRound(polledRound);
        } else if (
          instanceChanged &&
          polledRound?.status === RoundStatus.Active
        ) {
          setLastCompletedRound(null);
        } else if (
          nextSession.phase === SessionPhase.RoundActive &&
          !nextSession.lastCompletedRound
        ) {
          setLastCompletedRound(null);
        }
      }
    },
    [],
  );

  const clearMatch = useCallback(() => {
    setRoomCode(null);
    setSessionId(null);
    setRoom(null);
    setSession(null);
    setLastCompletedRound(null);
    setWordHistory([]);
    setLoadError(null);
    setActionError(null);
    setPollError(null);
    setBootstrapStatus('idle');
    activeRoundInstanceRef.current = null;
    sessionRef.current = null;
    bootstrapPromiseRef.current = null;
    refreshSessionPromiseRef.current = null;
    clearStoredOnlineMatch();
    clearTurnClock();
    resetHistoryClock();
  }, [clearTurnClock, resetHistoryClock]);

  const loadMatch = useCallback(
    async (code: string, options?: {knownSessionId?: string}) => {
      const normalized = normalizeRoomCode(code);
      if (!normalized) {
        setLoadError('Invalid room code.');
        setBootstrapStatus('error');
        return;
      }

      if (!player) {
        setLoadError('Sign in to join an online match.');
        setBootstrapStatus('error');
        return;
      }

      if (bootstrapPromiseRef.current) {
        await bootstrapPromiseRef.current;
        return;
      }

      const promise = (async () => {
        bootstrapInFlight.current = true;
        setLoadError(null);

        try {
          const roomResult = await api.getRoom(normalized);
          const nextRoom = roomResult.room;
          const membership = nextRoom.members.find(
            (member) => member.playerId === player.id,
          );
          if (!membership) {
            throw new Error(memberErrorMessage());
          }

          const linkedSessionId =
            nextRoom.matchSessionId ?? options?.knownSessionId ?? null;
          if (!linkedSessionId) {
            throw new Error('This room has not started a match yet.');
          }

          const sameSession =
            sessionIdRef.current === linkedSessionId &&
            sessionRef.current != null;

          if (!sameSession) {
            setBootstrapStatus('loading');
          }

          const sessionResult = await api.getSession(linkedSessionId);
          if (sessionResult.sessionId !== linkedSessionId) {
            throw new Error('Match session mismatch.');
          }

          persistOnlineMatch({
            roomCode: normalized,
            sessionId: linkedSessionId,
          });
          setRoomCode(normalized);
          setSessionId(linkedSessionId);
          setRoom(nextRoom);

          if (sameSession) {
            ingestSession(linkedSessionId, sessionResult.session);
          } else {
            activeRoundInstanceRef.current =
              sessionResult.session.activeRoundInstanceId;
            sessionRef.current = sessionResult.session;
            setSession(sessionResult.session);
            setWordHistory(
              reconcileWordHistory([], sessionResult.session.currentRound),
            );
            setLastCompletedRound(
              sessionResult.session.lastCompletedRound ?? null,
            );
          }
          setBootstrapStatus('ready');
        } catch (error) {
          setLoadError(bootstrapFailureMessage(error));
          setBootstrapStatus('error');
        } finally {
          bootstrapInFlight.current = false;
        }
      })();

      bootstrapPromiseRef.current = promise;
      try {
        await promise;
      } finally {
        if (bootstrapPromiseRef.current === promise) {
          bootstrapPromiseRef.current = null;
        }
      }
    },
    [api, ingestSession, player],
  );

  const bootstrapFromRoomCode = useCallback(
    async (code: string) => {
      await loadMatch(code);
    },
    [loadMatch],
  );

  const restoreFromStorage = useCallback(async () => {
    const stored = readStoredOnlineMatch();
    if (!stored) {
      setBootstrapStatus('idle');
      return;
    }
    await loadMatch(stored.roomCode, {knownSessionId: stored.sessionId});
  }, [loadMatch]);

  const refreshSession = useCallback(async () => {
    const id = sessionIdRef.current;
    if (!id || bootstrapInFlight.current) {
      return;
    }

    if (refreshSessionPromiseRef.current) {
      await refreshSessionPromiseRef.current;
      return;
    }

    const promise = (async () => {
      try {
        const result = await api.getSession(id);
        ingestSession(result.sessionId, result.session);
        setPollError(null);
      } catch (error) {
        setPollError(mapSessionPollError(error));
      }
    })();

    refreshSessionPromiseRef.current = promise;
    try {
      await promise;
    } finally {
      if (refreshSessionPromiseRef.current === promise) {
        refreshSessionPromiseRef.current = null;
      }
    }
  }, [api, ingestSession]);

  const finishCompletedRound = useCallback(
    async (completedRound: RoundDto): Promise<OnlineRoundActionOutcome> => {
      const id = sessionIdRef.current;
      if (!id) {
        return {ok: false, message: 'No active match session.'};
      }

      setLastCompletedRound(completedRound);
      try {
        const result = await api.completeRound(id);
        ingestSession(result.sessionId, result.session);
        clearTurnClock();
        setActionError(null);
        return {
          ok: true,
          roundCompleted: true,
          nextPath: '/online/round-result',
        };
      } catch (error) {
        if (
          error instanceof ApiError &&
          error.status === 409 &&
          error.code === 'SESSION_CONFLICT'
        ) {
          await refreshSession();
          const latest = sessionRef.current;
          if (
            latest?.phase === SessionPhase.AwaitingRound ||
            latest?.phase === SessionPhase.MatchComplete
          ) {
            clearTurnClock();
            return {
              ok: true,
              roundCompleted: true,
              nextPath: '/online/round-result',
            };
          }
        }
        const message = mapCompleteRoundApiError(error);
        setActionError(message);
        return {ok: false, message};
      }
    },
    [api, clearTurnClock, ingestSession, refreshSession],
  );

  const afterRoundMutation = useCallback(
    async (
      response: {sessionId: string; session: SessionDto},
      historyEntry?: WordHistoryEntry,
    ): Promise<OnlineRoundActionOutcome> => {
      ingestSession(response.sessionId, response.session, {historyEntry});
      const round = response.session.currentRound;
      if (round?.status === RoundStatus.Completed) {
        return finishCompletedRound(round);
      }

      clearTurnClock();
      setActionError(null);
      return {ok: true, roundCompleted: false};
    },
    [clearTurnClock, finishCompletedRound, ingestSession],
  );

  const startRoundWithWord = useCallback(
    async (startingWord: string): Promise<OnlineStartRoundOutcome> => {
      if (roundStartInFlight.current) {
        return {ok: false, message: 'The round is already starting.'};
      }

      const id = sessionIdRef.current;
      if (!id) {
        return {ok: false, message: 'No active match session.'};
      }

      const word = startingWord.trim();
      if (word.length === 0) {
        return {ok: false, message: 'Enter a starting word.'};
      }

      roundStartInFlight.current = true;
      setActionError(null);
      try {
        const result = await api.startRound(id, word);
        const startedWord =
          result.session.currentRound?.currentWord ?? word.trim();
        ingestSession(result.sessionId, result.session, {
          resetRoundHistory: true,
          historyEntry: {
            word: startedWord,
            playerId: null,
            playerName: null,
            playedAtMs: Date.now(),
          },
        });
        setLastCompletedRound(null);
        clearTurnClock();
        resetHistoryClock();
        return {ok: true};
      } catch (error) {
        const message = mapStartRoundApiError(error);
        setActionError(message);
        return {ok: false, message};
      } finally {
        roundStartInFlight.current = false;
      }
    },
    [api, clearTurnClock, ingestSession, resetHistoryClock],
  );

  const submitMove = useCallback(
    async (nextWord: string): Promise<OnlineRoundActionOutcome> => {
      if (roundActionInFlight.current) {
        return {ok: false, message: 'A move is already being submitted.'};
      }

      const id = sessionIdRef.current;
      if (!id || !player) {
        return {ok: false, message: 'No active match session.'};
      }

      roundActionInFlight.current = true;
      setActionError(null);
      try {
        const result = await api.submitMove(id, player.id, nextWord);
        const historyEntry: WordHistoryEntry = {
          word: result.session.currentRound?.currentWord ?? nextWord.trim(),
          playerId: player.id,
          playerName: player.displayName,
          playedAtMs: Date.now(),
        };
        return await afterRoundMutation(result, historyEntry);
      } catch (error) {
        const message = mapMoveApiError(error);
        setActionError(message);
        return {ok: false, message};
      } finally {
        roundActionInFlight.current = false;
      }
    },
    [afterRoundMutation, api, player],
  );

  const expireTurn = useCallback(async (): Promise<OnlineRoundActionOutcome> => {
    if (roundActionInFlight.current) {
      return {ok: false, message: 'A move is already being submitted.'};
    }

    const id = sessionIdRef.current;
    if (!id) {
      return {ok: false, message: 'No active match session.'};
    }

    roundActionInFlight.current = true;
    setActionError(null);
    try {
      const result = await api.expireTurn(id);
      return await afterRoundMutation(result);
    } catch (error) {
      const message = mapMoveApiError(error);
      setActionError(message);
      return {ok: false, message};
    } finally {
      roundActionInFlight.current = false;
    }
  }, [afterRoundMutation, api]);

  const recordCompletedRound =
    useCallback(async (): Promise<OnlineRoundActionOutcome> => {
      const current = sessionRef.current;
      const round = current?.currentRound;
      if (
        !current ||
        current.phase !== SessionPhase.RoundActive ||
        !round ||
        round.status !== RoundStatus.Completed
      ) {
        return {ok: false, message: 'There is no completed round to record.'};
      }

      if (roundActionInFlight.current) {
        return {ok: false, message: 'A move is already being submitted.'};
      }

      roundActionInFlight.current = true;
      try {
        return await finishCompletedRound(round);
      } finally {
        roundActionInFlight.current = false;
      }
    }, [finishCompletedRound]);

  const isHost = Boolean(
    room && player && room.hostPlayerId === player.id,
  );

  const value = useMemo(
    () => ({
      roomCode,
      sessionId,
      room,
      session,
      lastCompletedRound,
      wordHistory,
      bootstrapStatus,
      loadError,
      actionError,
      pollError,
      isHost,
      bootstrapFromRoomCode,
      restoreFromStorage,
      refreshSession,
      clearMatch,
      setLastCompletedRound,
      startRoundWithWord,
      submitMove,
      expireTurn,
      recordCompletedRound,
      savePausedTurn,
      peekPausedTurn,
      pauseHistoryClock,
      resumeHistoryClock,
      historyNowMs,
    }),
    [
      actionError,
      bootstrapFromRoomCode,
      bootstrapStatus,
      clearMatch,
      expireTurn,
      historyNowMs,
      isHost,
      lastCompletedRound,
      loadError,
      pauseHistoryClock,
      peekPausedTurn,
      pollError,
      recordCompletedRound,
      refreshSession,
      restoreFromStorage,
      resumeHistoryClock,
      room,
      roomCode,
      savePausedTurn,
      session,
      sessionId,
      startRoundWithWord,
      submitMove,
      wordHistory,
    ],
  );

  return (
    <OnlineMatchContext.Provider value={value}>
      {children}
    </OnlineMatchContext.Provider>
  );
}