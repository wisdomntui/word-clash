import {useEffect, useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Button} from '../components/common/Button.tsx';
import {AppLayout} from '../components/layout/AppLayout.tsx';
import {LeaveMatchDialog} from '../features/gameplay/components/LeaveMatchDialog.tsx';
import {GameplayHeader} from '../features/gameplay/components/GameplayHeader.tsx';
import {PlayerStrip} from '../features/gameplay/components/PlayerStrip.tsx';
import {TurnTimer} from '../features/gameplay/components/TurnTimer.tsx';
import {WordGuessForm} from '../features/gameplay/components/WordGuessForm.tsx';
import {WordHistory} from '../features/gameplay/components/WordHistory.tsx';
import {WordTiles} from '../features/gameplay/components/WordTiles.tsx';
import {OnlineMatchPhaseGate} from '../features/online/components/OnlineMatchPhaseGate.tsx';
import {OnlineSessionGate} from '../features/online/components/OnlineSessionGate.tsx';
import type {OnlineRoundActionOutcome} from '../context/OnlineMatchContext.ts';
import {useOnlineMatch} from '../hooks/useOnlineMatch.ts';
import {useOnlinePlayer} from '../hooks/useOnlinePlayer.ts';
import {RoundStatus} from '../services/game-engine.ts';
import {useTurnTimer} from '../hooks/useTurnTimer.ts';

function roundTitle(
  roundsPlayed: number,
  roundsToPlay: number,
  suddenDeath: boolean,
): string {
  if (suddenDeath) {
    return 'Sudden death';
  }
  return `Round ${roundsPlayed + 1} / ${roundsToPlay}`;
}

function turnKeyForRound(
  roundInstanceId: string | null,
  activePlayerIndex: number,
  currentWord: string,
  eliminatedCount: number,
): string {
  return `${roundInstanceId ?? 'round'}:${activePlayerIndex}:${currentWord}:${eliminatedCount}`;
}

function OnlinePlayScreen() {
  const {session} = useOnlineMatch();
  const round = session?.currentRound ?? null;

  if (!session || !round) {
    return null;
  }

  if (round.status === RoundStatus.Completed) {
    return <OnlineUnrecordedRoundFinish />;
  }

  const turnKey = turnKeyForRound(
    session.activeRoundInstanceId,
    round.activePlayerIndex,
    round.currentWord,
    round.eliminatedPlayerOrder.length,
  );

  return <OnlineActiveRoundPlay key={turnKey} turnKey={turnKey} />;
}

function OnlineUnrecordedRoundFinish() {
  const navigate = useNavigate();
  const {recordCompletedRound} = useOnlineMatch();
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const attemptedRef = useRef(false);

  async function retryFinish() {
    setRetrying(true);
    const outcome = await recordCompletedRound();
    if (!outcome.ok) {
      setError(outcome.message);
      setRetrying(false);
      return;
    }
    if (outcome.roundCompleted) {
      navigate(outcome.nextPath, {replace: true});
    }
  }

  useEffect(() => {
    if (attemptedRef.current) {
      return;
    }
    attemptedRef.current = true;
    void retryFinish();
  }, []);

  return (
    <AppLayout title="Round complete" className="gap-4 pt-4">
      <p className="text-lg font-semibold text-text">
        {error
          ? 'The round ended, but the result could not be recorded.'
          : 'Recording round results…'}
      </p>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <div className="mt-auto pt-8">
        <Button
          fullWidth
          loading={retrying}
          disabled={retrying}
          className="min-h-12 rounded-lg text-base font-bold"
          onClick={() => {
            void retryFinish();
          }}
        >
          {error ? 'Retry' : 'Working…'}
        </Button>
      </div>
    </AppLayout>
  );
}

function OnlineActiveRoundPlay({turnKey}: {turnKey: string}) {
  const navigate = useNavigate();
  const {player} = useOnlinePlayer();
  const {
    session,
    room,
    wordHistory,
    pollError,
    clearMatch,
    submitMove,
    expireTurn,
    savePausedTurn,
    peekPausedTurn,
    pauseHistoryClock,
    resumeHistoryClock,
    historyNowMs,
  } = useOnlineMatch();
  const round = session?.currentRound ?? null;
  const turnSeconds = room?.settings.turnSeconds ?? 15;
  const activePlayer =
    round?.players[round.activePlayerIndex] ?? null;
  const isActivePlayer = Boolean(
    player && activePlayer && player.id === activePlayer.id,
  );

  const [guess, setGuess] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resolving, setResolving] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const pendingExpireRef = useRef(false);

  const [initialRemainingMs] = useState(
    () => peekPausedTurn(turnKey) ?? turnSeconds * 1_000,
  );

  const durationMs = turnSeconds * 1_000;

  async function handleExpire() {
    if (resolving) {
      pendingExpireRef.current = true;
      return;
    }

    setResolving(true);
    const outcome = await expireTurn();
    if (!outcome.ok) {
      setError(outcome.message);
      setResolving(false);
      return;
    }
    if (outcome.roundCompleted) {
      navigate(outcome.nextPath, {replace: true});
    }
  }

  const timer = useTurnTimer({
    durationMs,
    enabled: Boolean(round) && isActivePlayer,
    paused: leaveOpen,
    initialRemainingMs,
    onExpire: handleExpire,
  });

  const timeUp = isActivePlayer && timer.remainingMs <= 0;

  useEffect(() => {
    return () => {
      if (isActivePlayer) {
        savePausedTurn(turnKey, timer.remainingMs);
      }
    };
  }, [isActivePlayer, savePausedTurn, timer.remainingMs, turnKey]);

  useEffect(() => {
    if (!isActivePlayer) {
      return;
    }
    if (timer.paused) {
      pauseHistoryClock();
      return;
    }
    resumeHistoryClock();
  }, [
    isActivePlayer,
    pauseHistoryClock,
    resumeHistoryClock,
    timer.paused,
  ]);

  useEffect(() => {
    if (!isActivePlayer) {
      return;
    }
    resumeHistoryClock();
    return () => {
      pauseHistoryClock();
    };
  }, [isActivePlayer, pauseHistoryClock, resumeHistoryClock]);

  if (!session || !round || !player) {
    return null;
  }

  function finishIfRoundEnded(outcome: OnlineRoundActionOutcome): boolean {
    if (!outcome.ok) {
      setError(outcome.message);
      return false;
    }

    if (outcome.roundCompleted) {
      navigate(outcome.nextPath, {replace: true});
    }
    return true;
  }

  const playerIndexById = Object.fromEntries(
    round.players.map((entry, index) => [entry.id, index]),
  );
  const inputDisabled = resolving || timeUp || leaveOpen || !isActivePlayer;
  const historyPaused =
    (isActivePlayer && (timer.paused || timeUp)) || !isActivePlayer;

  function leaveForHome() {
    setLeaveOpen(true);
  }

  function stayInMatch() {
    setLeaveOpen(false);
  }

  function confirmLeave() {
    clearMatch();
    navigate('/', {replace: true});
  }

  async function handleSubmit() {
    if (inputDisabled) {
      return;
    }

    setResolving(true);
    const outcome = await submitMove(guess);
    if (finishIfRoundEnded(outcome)) {
      if (outcome.ok && !outcome.roundCompleted) {
        setGuess('');
        setError(null);
        setResolving(false);
      }
      return;
    }

    setResolving(false);
    if (pendingExpireRef.current || timer.remainingMs <= 0) {
      pendingExpireRef.current = false;
      void handleExpire();
    }
  }

  return (
    <AppLayout className="gap-5 pt-1">
      <GameplayHeader
        title={roundTitle(
          session.match.roundsPlayed,
          session.match.roundsToPlay,
          session.match.suddenDeath,
        )}
        onBack={leaveForHome}
      />

      {pollError ? (
        <p className="text-xs text-warning" role="status">
          {pollError}
        </p>
      ) : null}

      <PlayerStrip
        players={round.players}
        activePlayerId={activePlayer?.id ?? null}
        eliminatedPlayerIds={new Set(round.eliminatedPlayerIds)}
      />

      <div className="flex flex-col items-center gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">
          Current word
        </p>
        <WordTiles word={round.currentWord} />
      </div>

      {isActivePlayer ? (
        <>
          <TurnTimer
            remainingSeconds={timer.remainingSeconds}
            durationSeconds={turnSeconds}
            paused={timer.paused}
          />

          <p className="text-center text-sm font-semibold text-text">
            Your turn. Change one letter.
          </p>

          <WordGuessForm
            value={guess}
            error={timeUp && !error ? 'Time is up.' : error}
            disabled={inputDisabled}
            maxLength={round.currentWord.length}
            onChange={(value) => {
              setGuess(value);
              if (error) {
                setError(null);
              }
            }}
            onSubmit={() => {
              void handleSubmit();
            }}
          />

          {timeUp && error ? (
            <Button
              variant="secondary"
              fullWidth
              disabled={resolving}
              onClick={() => {
                void handleExpire();
              }}
            >
              Retry timeout
            </Button>
          ) : null}
        </>
      ) : (
        <p className="text-center text-sm font-semibold text-text" role="status">
          {activePlayer
            ? `Waiting for ${activePlayer.name}…`
            : 'Waiting for the next turn…'}
        </p>
      )}

      <WordHistory
        entries={wordHistory}
        playerIndexById={playerIndexById}
        paused={historyPaused}
        nowMs={historyNowMs}
      />

      <LeaveMatchDialog
        open={leaveOpen}
        onStay={stayInMatch}
        onLeave={confirmLeave}
      />
    </AppLayout>
  );
}

export function OnlinePlayPage() {
  return (
    <OnlineSessionGate>
      <OnlineMatchPhaseGate expectedPath="/online/play">
        <OnlinePlayScreen />
      </OnlineMatchPhaseGate>
    </OnlineSessionGate>
  );
}