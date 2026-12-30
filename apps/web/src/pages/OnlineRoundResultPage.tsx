import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Button} from '../components/common/Button.tsx';
import {CelebrationHeader} from '../components/common/CelebrationHeader.tsx';
import {Scoreboard} from '../components/common/Scoreboard.tsx';
import {LeaveMatchDialog} from '../features/gameplay/components/LeaveMatchDialog.tsx';
import {ChevronLeftIcon} from '../features/game-setup/components/SetupIcons.tsx';
import {OnlineMatchPhaseGate} from '../features/online/components/OnlineMatchPhaseGate.tsx';
import {OnlineSessionGate} from '../features/online/components/OnlineSessionGate.tsx';
import {
  matchDtoToMatchState,
  roundDtoToRoundState,
} from '../features/online/utils/round-dto.ts';
import {
  formatRoundPoints,
  roundResultNote,
  roundStandingRows,
} from '../features/round-result/standings.ts';
import {useOnlineMatch} from '../hooks/useOnlineMatch.ts';
import {AppLayout} from '../components/layout/AppLayout.tsx';
import {classNames} from '../utils/classNames.ts';
import {RoundEndReason, SessionPhase} from '../services/game-engine.ts';

function OnlineRoundResultScreen() {
  const navigate = useNavigate();
  const {
    session,
    lastCompletedRound: clientLastCompletedRound,
    isHost,
    clearMatch,
    pollError,
  } = useOnlineMatch();
  const [leaveOpen, setLeaveOpen] = useState(false);
  const lastCompletedRound =
    session?.lastCompletedRound ?? clientLastCompletedRound;

  if (!session || !lastCompletedRound) {
    return (
      <AppLayout className="items-center justify-center px-4 pt-8">
        <p className="text-center text-sm text-text-muted" role="status">
          Round results are not available yet. Stay on this screen or retry in a
          moment.
        </p>
        {pollError ? (
          <p className="mt-2 text-center text-xs text-warning" role="status">
            {pollError}
          </p>
        ) : null}
      </AppLayout>
    );
  }

  const matchComplete = session.phase === SessionPhase.MatchComplete;
  const stalemate =
    lastCompletedRound.endReason === RoundEndReason.Stalemate;
  const roundState = roundDtoToRoundState(lastCompletedRound);
  const rows = roundStandingRows(roundState);
  const playerIndexById = Object.fromEntries(
    lastCompletedRound.players.map((player, index) => [player.id, index]),
  );
  const note = roundResultNote(
    matchDtoToMatchState(session.match),
    matchComplete,
    stalemate,
  );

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

  function goToNextStep() {
    navigate(matchComplete ? '/online/match-result' : '/online/start-word', {
      replace: false,
    });
  }

  return (
    <AppLayout className="gap-5 pt-1">
      <div className="flex items-center">
        <button
          type="button"
          onClick={leaveForHome}
          aria-label="Leave match"
          className={classNames(
            'inline-flex size-11 items-center justify-center rounded-md text-text',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          )}
        >
          <ChevronLeftIcon />
        </button>
      </div>

      {pollError ? (
        <p className="text-xs text-warning" role="status">
          {pollError}
        </p>
      ) : null}

      <CelebrationHeader variant="trophy" title="Round Complete!" />

      {note ? (
        <p className="text-center text-sm text-text-muted">{note}</p>
      ) : (
        <p className="text-center text-sm text-text-muted">
          Round {session.match.roundsPlayed} of {session.match.roundsToPlay}
        </p>
      )}

      <Scoreboard
        rows={rows}
        playerIndexById={playerIndexById}
        formatPoints={formatRoundPoints}
        emphasizeLeader
        highlightLeader={!stalemate}
        trailingForRow={(row) =>
          stalemate
            ? formatRoundPoints(row.points)
            : row.eliminated && row.points === 0
              ? 'Eliminated'
              : formatRoundPoints(row.points)
        }
      />

      <div className="mt-auto flex flex-col gap-2 pt-8">
        {isHost ? (
          <Button
            fullWidth
            className="min-h-12 rounded-lg text-base font-bold"
            onClick={goToNextStep}
          >
            {matchComplete ? 'Final Scores' : 'Next Round'}
          </Button>
        ) : (
          <>
            <p className="text-center text-sm text-text-muted" role="status">
              {matchComplete
                ? 'Waiting for someone to open final scores…'
                : 'Waiting for the host to start the next round…'}
            </p>
            {matchComplete ? (
              <Button
                fullWidth
                className="min-h-12 rounded-lg text-base font-bold"
                onClick={goToNextStep}
              >
                Final Scores
              </Button>
            ) : (
              <Button
                fullWidth
                disabled
                className="min-h-12 rounded-lg text-base font-bold"
              >
                Waiting for host
              </Button>
            )}
          </>
        )}
      </div>

      <LeaveMatchDialog
        open={leaveOpen}
        onStay={stayInMatch}
        onLeave={confirmLeave}
      />
    </AppLayout>
  );
}

export function OnlineRoundResultPage() {
  return (
    <OnlineSessionGate>
      <OnlineMatchPhaseGate expectedPath="/online/round-result">
        <OnlineRoundResultScreen />
      </OnlineMatchPhaseGate>
    </OnlineSessionGate>
  );
}