import {useState} from 'react';
import {Navigate, useNavigate} from 'react-router-dom';
import {Button} from '../components/Button.tsx';
import {LeaveMatchDialog} from '../components/LeaveMatchDialog.tsx';
import {CelebrationHeader} from '../components/results/CelebrationHeader.tsx';
import {Scoreboard} from '../components/results/Scoreboard.tsx';
import {ChevronLeftIcon} from '../components/setup/SetupIcons.tsx';
import {AppLayout} from '../layout/AppLayout.tsx';
import {classNames} from '../lib/classNames.ts';
import {RoundEndReason, SessionPhase} from '../lib/game-engine.ts';
import {
  formatRoundPoints,
  roundResultNote,
  roundStandingRows,
} from '../pass-and-play/standings.ts';
import {usePassAndPlay} from '../pass-and-play/usePassAndPlay.ts';
import {usePassAndPlaySetup} from '../pass-and-play/usePassAndPlaySetup.ts';

export function RoundResultPage() {
  const navigate = useNavigate();
  const {setupConfirmed} = usePassAndPlaySetup();
  const {session, lastCompletedRound, abandonMatch} = usePassAndPlay();
  const [leaveOpen, setLeaveOpen] = useState(false);

  if (!setupConfirmed) {
    return <Navigate to="/players" replace />;
  }

  if (session?.phase === SessionPhase.RoundActive) {
    return <Navigate to="/play" replace />;
  }

  if (!session || !lastCompletedRound) {
    return <Navigate to="/" replace />;
  }

  const matchComplete = session.phase === SessionPhase.MatchComplete;
  const stalemate = lastCompletedRound.endReason === RoundEndReason.Stalemate;
  const rows = roundStandingRows(lastCompletedRound);
  const playerIndexById = Object.fromEntries(
    lastCompletedRound.players.map((player, index) => [player.id, index]),
  );
  const note = roundResultNote(session.match, matchComplete, stalemate);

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

      <div className="mt-auto pt-8">
        <Button
          fullWidth
          className="min-h-12 rounded-lg text-base font-bold"
          onClick={() =>
            navigate(matchComplete ? '/match-result' : '/start-word')
          }
        >
          {matchComplete ? 'Final Scores' : 'Next Round'}
        </Button>
      </div>

      <LeaveMatchDialog
        open={leaveOpen}
        onStay={stayInMatch}
        onLeave={confirmLeave}
      />
    </AppLayout>
  );
}
