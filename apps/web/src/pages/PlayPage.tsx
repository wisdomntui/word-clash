import {useEffect, useRef, useState} from 'react';
import {Navigate, useNavigate} from 'react-router-dom';
import {Button} from '../components/common/Button.tsx';
import {LeaveMatchDialog} from '../features/gameplay/components/LeaveMatchDialog.tsx';
import {GameplayHeader} from '../features/gameplay/components/GameplayHeader.tsx';
import {PlayerStrip} from '../features/gameplay/components/PlayerStrip.tsx';
import {TurnTimer} from '../features/gameplay/components/TurnTimer.tsx';
import {WordGuessForm} from '../features/gameplay/components/WordGuessForm.tsx';
import {WordHistory} from '../features/gameplay/components/WordHistory.tsx';
import {WordTiles} from '../features/gameplay/components/WordTiles.tsx';
import {AppLayout} from '../components/layout/AppLayout.tsx';
import {RoundStatus, SessionPhase} from '../services/game-engine.ts';
import {needsFirstRoundBriefing} from '../features/gameplay/briefing.ts';
import {useTurnTimer} from '../features/gameplay/useTurnTimer.ts';
import {usePassAndPlay} from '../features/gameplay/usePassAndPlay.ts';
import {usePassAndPlaySetup} from '../features/game-setup/usePassAndPlaySetup.ts';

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

export function PlayPage() {
  const {setupConfirmed} = usePassAndPlaySetup();
  const {session, lastCompletedRound, briefingSeen} = usePassAndPlay();
  const round = session?.currentRound ?? null;

  if (!setupConfirmed) {
    return <Navigate to="/players" replace />;
  }

  if (!session) {
    return <Navigate to="/" replace />;
  }

  if (session.phase === SessionPhase.MatchComplete) {
    return (
      <Navigate
        to={lastCompletedRound ? '/round-result' : '/match-result'}
        replace
      />
    );
  }

  if (session.phase === SessionPhase.AwaitingRound && lastCompletedRound) {
    return <Navigate to="/round-result" replace />;
  }

  if (session.phase !== SessionPhase.RoundActive || !round) {
    return <Navigate to="/start-word" replace />;
  }

  if (needsFirstRoundBriefing(session.match, briefingSeen)) {
    return <Navigate to="/instructions" replace />;
  }

  if (round.status === RoundStatus.Completed) {
    return <UnrecordedRoundFinish />;
  }

  const turnKey = turnKeyForRound(
    session.activeRoundInstanceId,
    round.activePlayerIndex,
    round.currentWord,
    round.eliminatedPlayerOrder.length,
  );

  return <ActiveRoundPlay key={turnKey} turnKey={turnKey} />;
}

function UnrecordedRoundFinish() {
  const navigate = useNavigate();
  const {recordCompletedRound} = usePassAndPlay();
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);

  function retryFinish() {
    setRetrying(true);
    const outcome = recordCompletedRound();
    if (!outcome.ok) {
      setError(outcome.message);
      setRetrying(false);
      return;
    }
    if (outcome.roundCompleted) {
      navigate(outcome.nextPath, {replace: true});
    }
  }

  return (
    <AppLayout title="Round complete" className="gap-4 pt-4">
      <p className="text-lg font-semibold text-text">
        The round ended, but the result could not be recorded.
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
          onClick={retryFinish}
        >
          Retry
        </Button>
      </div>
    </AppLayout>
  );
}

function ActiveRoundPlay({turnKey}: {turnKey: string}) {
  const navigate = useNavigate();
  const {setup} = usePassAndPlaySetup();
  const {
    session,
    wordHistory,
    abandonMatch,
    submitMove,
    expireTurn,
    savePausedTurn,
    peekPausedTurn,
    pauseHistoryClock,
    resumeHistoryClock,
    historyNowMs,
  } = usePassAndPlay();
  const round = session?.currentRound ?? null;
  const [guess, setGuess] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resolving, setResolving] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const pendingExpireRef = useRef(false);
  const [initialRemainingMs] = useState(
    () => peekPausedTurn(turnKey) ?? setup.turnSeconds * 1_000,
  );

  const durationMs = setup.turnSeconds * 1_000;
  const timer = useTurnTimer({
    durationMs,
    enabled: Boolean(round),
    paused: leaveOpen,
    initialRemainingMs,
    onExpire: handleExpire,
  });

  useEffect(() => {
    return () => {
      savePausedTurn(turnKey, timer.remainingMs);
    };
  }, [savePausedTurn, timer.remainingMs, turnKey]);

  useEffect(() => {
    if (timer.paused) {
      pauseHistoryClock();
      return;
    }
    resumeHistoryClock();
  }, [pauseHistoryClock, resumeHistoryClock, timer.paused]);

  useEffect(() => {
    resumeHistoryClock();
    return () => {
      pauseHistoryClock();
    };
  }, [pauseHistoryClock, resumeHistoryClock]);

  if (!session || !round) {
    return <Navigate to="/start-word" replace />;
  }

  const activePlayer = round.players[round.activePlayerIndex] ?? null;
  const playerIndexById = Object.fromEntries(
    round.players.map((player, index) => [player.id, index]),
  );
  const timeUp = timer.remainingMs <= 0;
  const inputDisabled = resolving || timeUp || leaveOpen;
  const historyPaused = timer.paused || timeUp;

  function leaveForHome() {
    setLeaveOpen(true);
  }

  function stayInMatch() {
    setLeaveOpen(false);
  }

  function confirmLeave() {
    navigate('/', {replace: true});
    abandonMatch();
  }

  function finishIfRoundEnded(
    outcome: ReturnType<typeof submitMove>,
  ): boolean {
    if (!outcome.ok) {
      setError(outcome.message);
      return false;
    }

    if (outcome.roundCompleted) {
      navigate(outcome.nextPath, {replace: true});
    }
    return true;
  }

  function handleExpire() {
    if (resolving) {
      pendingExpireRef.current = true;
      return;
    }

    setResolving(true);
    const outcome = expireTurn();
    if (!finishIfRoundEnded(outcome)) {
      setResolving(false);
    }
  }

  function handleSubmit() {
    if (inputDisabled) {
      return;
    }

    setResolving(true);
    const outcome = submitMove(guess);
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
      handleExpire();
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

      <PlayerStrip
        players={round.players}
        activePlayerId={activePlayer?.id ?? null}
        eliminatedPlayerIds={round.eliminatedPlayerIds}
      />

      <div className="flex flex-col items-center gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">
          Current word
        </p>
        <WordTiles word={round.currentWord} />
      </div>

      <TurnTimer
        remainingSeconds={timer.remainingSeconds}
        durationSeconds={setup.turnSeconds}
        paused={timer.paused}
      />

      <p className="text-center text-sm font-semibold text-text">
        {activePlayer
          ? `Pass to ${activePlayer.name}. Change one letter.`
          : 'Change one letter.'}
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
        onSubmit={handleSubmit}
      />

      {timeUp && error ? (
        <Button
          variant="secondary"
          fullWidth
          disabled={resolving}
          onClick={handleExpire}
        >
          Retry timeout
        </Button>
      ) : null}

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
