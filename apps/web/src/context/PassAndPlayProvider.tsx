import {useRef, useState, type ReactNode} from 'react';
import {
  RoundStatus,
  SessionPhase,
  completeRound,
  createGameSession,
  expireSessionTurn,
  isDictionaryWord,
  startRound,
  submitSessionMove,
  type GameSession,
  type RoundState,
  type WordDictionary,
} from '../services/game-engine.ts';
import {loadDictionary} from '../services/load-dictionary.ts';
import {
  PassAndPlayContext,
  type DictionaryStatus,
  type RoundActionOutcome,
  type StartRoundOutcome,
} from './PassAndPlayContext.ts';
import {persistBriefingSeen, readBriefingSeen} from '../features/gameplay/briefing.ts';
import {
  moveErrorMessage,
  startingWordErrorMessage,
} from '../features/gameplay/session-messages.ts';
import type {PassAndPlaySetup} from '../features/game-setup/setup-types.ts';
import {usePassAndPlaySetup} from '../hooks/usePassAndPlaySetup.ts';
import type {WordHistoryEntry} from '../features/gameplay/word-history.ts';

type DictionaryState =
  | {status: 'ready'; dictionary: WordDictionary; error: null}
  | {status: 'error'; dictionary: null; error: string};

type PausedTurn = {
  turnKey: string;
  remainingMs: number;
};

type HistoryClock = {
  pausedAccumulatedMs: number;
  pauseStartedAtMs: number | null;
};

function readDictionary(): DictionaryState {
  try {
    return {status: 'ready', dictionary: loadDictionary(), error: null};
  } catch {
    return {
      status: 'error',
      dictionary: null,
      error: 'The word list could not be loaded.',
    };
  }
}

function createSessionFromSetup(setup: PassAndPlaySetup): GameSession {
  return createGameSession({
    players: setup.players.map((player) => ({
      id: player.id,
      name: player.name.trim(),
    })),
    roundsToPlay: setup.roundsToPlay,
  });
}

export function PassAndPlayProvider({children}: {children: ReactNode}) {
  const {setup, setupConfirmed} = usePassAndPlaySetup();
  const [dictionaryState] = useState<DictionaryState>(readDictionary);
  const [session, setSession] = useState<GameSession | null>(null);
  const [briefingSeen, setBriefingSeen] = useState(readBriefingSeen);
  const [wordHistory, setWordHistory] = useState<WordHistoryEntry[]>([]);
  const [lastCompletedRound, setLastCompletedRound] =
    useState<RoundState | null>(null);
  const sessionRef = useRef<GameSession | null>(null);
  const roundStartInFlight = useRef(false);
  const roundActionInFlight = useRef(false);
  const pausedTurnRef = useRef<PausedTurn | null>(null);
  const historyClockRef = useRef<HistoryClock>({
    pausedAccumulatedMs: 0,
    pauseStartedAtMs: null,
  });

  const dictionaryStatus: DictionaryStatus = dictionaryState.status;

  function replaceSession(next: GameSession | null) {
    sessionRef.current = next;
    setSession(next);
  }

  function clearTurnClock() {
    pausedTurnRef.current = null;
  }

  function resetHistoryClock() {
    historyClockRef.current = {
      pausedAccumulatedMs: 0,
      pauseStartedAtMs: null,
    };
  }

  function pauseHistoryClock() {
    if (historyClockRef.current.pauseStartedAtMs == null) {
      historyClockRef.current.pauseStartedAtMs = Date.now();
    }
  }

  function resumeHistoryClock() {
    const pauseStartedAtMs = historyClockRef.current.pauseStartedAtMs;
    if (pauseStartedAtMs == null) {
      return;
    }
    historyClockRef.current.pausedAccumulatedMs += Date.now() - pauseStartedAtMs;
    historyClockRef.current.pauseStartedAtMs = null;
  }

  function historyNowMs() {
    const {pausedAccumulatedMs, pauseStartedAtMs} = historyClockRef.current;
    const pausedForMs =
      pauseStartedAtMs == null ? 0 : Date.now() - pauseStartedAtMs;
    return Date.now() - pausedAccumulatedMs - pausedForMs;
  }

  function acknowledgeBriefing() {
    persistBriefingSeen();
    setBriefingSeen(true);
  }

  function beginMatch() {
    roundActionInFlight.current = false;
    clearTurnClock();
    resetHistoryClock();
    setWordHistory([]);
    setLastCompletedRound(null);
    replaceSession(createSessionFromSetup(setup));
  }

  function abandonMatch() {
    roundStartInFlight.current = false;
    roundActionInFlight.current = false;
    clearTurnClock();
    resetHistoryClock();
    setWordHistory([]);
    setLastCompletedRound(null);
    replaceSession(null);
  }

  function startRoundWithWord(startingWord: string): StartRoundOutcome {
    if (roundStartInFlight.current) {
      return {ok: false, message: 'The round is already starting.'};
    }

    if (dictionaryState.status !== 'ready') {
      return {ok: false, message: dictionaryState.error};
    }

    if (!setupConfirmed) {
      return {ok: false, message: 'Confirm the player setup first.'};
    }

    const word = startingWord.trim();
    if (word.length === 0) {
      return {ok: false, message: 'Enter a starting word.'};
    }

    let current = sessionRef.current;
    if (!current || current.phase !== SessionPhase.AwaitingRound) {
      if (current?.phase === SessionPhase.RoundActive) {
        return {ok: false, message: 'A round is already in progress.'};
      }
      current = createSessionFromSetup(setup);
    }

    roundStartInFlight.current = true;
    try {
      const result = startRound(current, word, dictionaryState.dictionary);
      if (!result.accepted) {
        return {ok: false, message: startingWordErrorMessage(result.reason)};
      }

      const startedWord = result.session.currentRound?.currentWord ?? word;
      replaceSession(result.session);
      clearTurnClock();
      resetHistoryClock();
      setLastCompletedRound(null);
      setWordHistory([
        {
          word: startedWord,
          playerId: null,
          playerName: null,
          playedAtMs: Date.now(),
        },
      ]);
      return {ok: true};
    } catch {
      // createRound currently throws when the starting word is not in the dictionary.
      if (!isDictionaryWord(word, dictionaryState.dictionary)) {
        return {ok: false, message: 'That word is not in the dictionary.'};
      }

      return {ok: false, message: 'The round could not be started.'};
    } finally {
      roundStartInFlight.current = false;
    }
  }

  function finishCompletedRound(
    nextSession: GameSession,
    completedRound: RoundState,
  ): RoundActionOutcome {
    const recorded = completeRound(nextSession);
    if (!recorded.accepted) {
      replaceSession(nextSession);
      setLastCompletedRound(completedRound);
      return {ok: false, message: 'The round could not be finished.'};
    }

    replaceSession(recorded.session);
    setLastCompletedRound(completedRound);
    clearTurnClock();
    return {
      ok: true,
      roundCompleted: true,
      nextPath: '/round-result',
    };
  }

  function applyRoundSession(
    nextSession: GameSession,
    historyEntry?: WordHistoryEntry,
  ): RoundActionOutcome {
    const round = nextSession.currentRound;
    if (historyEntry) {
      setWordHistory((current) => [...current, historyEntry]);
    }

    if (round?.status === RoundStatus.Completed) {
      return finishCompletedRound(nextSession, round);
    }

    replaceSession(nextSession);
    clearTurnClock();
    return {ok: true, roundCompleted: false};
  }

  function submitMove(nextWord: string): RoundActionOutcome {
    if (roundActionInFlight.current) {
      return {ok: false, message: 'A move is already being submitted.'};
    }

    if (dictionaryState.status !== 'ready') {
      return {ok: false, message: dictionaryState.error};
    }

    const current = sessionRef.current;
    const round = current?.currentRound;
    if (!current || current.phase !== SessionPhase.RoundActive || !round) {
      return {ok: false, message: 'There is no active round.'};
    }

    const activePlayer = round.players[round.activePlayerIndex];
    if (!activePlayer) {
      return {ok: false, message: 'The active player could not be found.'};
    }

    const word = nextWord.trim();
    if (word.length === 0) {
      return {ok: false, message: 'Enter a word.'};
    }

    roundActionInFlight.current = true;
    try {
      const result = submitSessionMove(
        current,
        activePlayer.id,
        word,
        dictionaryState.dictionary,
      );
      if (!result.accepted) {
        return {ok: false, message: moveErrorMessage(result.reason)};
      }

      const playedWord = result.session.currentRound?.currentWord ?? word;
      return applyRoundSession(result.session, {
        word: playedWord,
        playerId: activePlayer.id,
        playerName: activePlayer.name,
        playedAtMs: Date.now(),
      });
    } finally {
      roundActionInFlight.current = false;
    }
  }

  function expireTurn(): RoundActionOutcome {
    if (roundActionInFlight.current) {
      return {ok: false, message: 'A move is already being submitted.'};
    }

    if (dictionaryState.status !== 'ready') {
      return {ok: false, message: dictionaryState.error};
    }

    const current = sessionRef.current;
    if (
      !current ||
      current.phase !== SessionPhase.RoundActive ||
      !current.currentRound
    ) {
      return {ok: false, message: 'There is no active round.'};
    }

    roundActionInFlight.current = true;
    try {
      const result = expireSessionTurn(current, dictionaryState.dictionary);
      if (!result.accepted) {
        return {ok: false, message: moveErrorMessage(result.reason)};
      }

      return applyRoundSession(result.session);
    } finally {
      roundActionInFlight.current = false;
    }
  }

  function recordCompletedRound(): RoundActionOutcome {
    if (roundActionInFlight.current) {
      return {ok: false, message: 'A move is already being submitted.'};
    }

    const current = sessionRef.current;
    const round = current?.currentRound;
    if (!current || current.phase !== SessionPhase.RoundActive || !round) {
      return {ok: false, message: 'There is no completed round to record.'};
    }

    if (round.status !== RoundStatus.Completed) {
      return {ok: false, message: 'This round is still in progress.'};
    }

    roundActionInFlight.current = true;
    try {
      return finishCompletedRound(current, round);
    } finally {
      roundActionInFlight.current = false;
    }
  }

  function savePausedTurn(turnKey: string, remainingMs: number) {
    pausedTurnRef.current = {turnKey, remainingMs};
  }

  function peekPausedTurn(turnKey: string): number | null {
    const paused = pausedTurnRef.current;
    if (!paused || paused.turnKey !== turnKey) {
      return null;
    }
    return paused.remainingMs;
  }

  const value = {
    dictionaryStatus,
    dictionaryError: dictionaryState.error,
    dictionary: dictionaryState.dictionary,
    session,
    briefingSeen,
    acknowledgeBriefing,
    wordHistory,
    lastCompletedRound,
    beginMatch,
    abandonMatch,
    startRoundWithWord,
    submitMove,
    expireTurn,
    recordCompletedRound,
    savePausedTurn,
    peekPausedTurn,
    pauseHistoryClock,
    resumeHistoryClock,
    historyNowMs,
  };

  return (
    <PassAndPlayContext.Provider value={value}>
      {children}
    </PassAndPlayContext.Provider>
  );
}