import {Navigate, useNavigate} from 'react-router-dom';
import {Button} from '../components/Button.tsx';
import {AppLayout} from '../layout/AppLayout.tsx';
import {RoundEndReason, SessionPhase} from '../lib/game-engine.ts';
import {usePassAndPlay} from '../pass-and-play/usePassAndPlay.ts';
import {usePassAndPlaySetup} from '../pass-and-play/usePassAndPlaySetup.ts';

/** Temporary round-complete screen until Phase 3.5. */
export function RoundResultPlaceholderPage() {
  const navigate = useNavigate();
  const {setupConfirmed} = usePassAndPlaySetup();
  const {session, lastCompletedRound, abandonMatch} = usePassAndPlay();

  if (!setupConfirmed) {
    return <Navigate to="/players" replace />;
  }

  if (session?.phase === SessionPhase.MatchComplete) {
    return <Navigate to="/match-result" replace />;
  }

  if (session?.phase === SessionPhase.RoundActive) {
    return <Navigate to="/play" replace />;
  }

  if (!session || !lastCompletedRound) {
    return <Navigate to="/" replace />;
  }

  const winner = lastCompletedRound.players.find(
    (player) => player.id === lastCompletedRound.winnerId,
  );
  const summary =
    lastCompletedRound.endReason === RoundEndReason.Stalemate
      ? 'Stalemate. No points were awarded.'
      : winner
        ? `${winner.name} wins the round.`
        : 'The round is complete.';

  function leaveForHome() {
    abandonMatch();
    navigate('/', {replace: true});
  }

  return (
    <AppLayout title="Round complete" className="gap-4 pt-4">
      <p className="text-sm text-text-muted">
        Full round results arrive in the next step.
      </p>
      <p className="text-lg font-semibold text-text">{summary}</p>
      <div className="mt-auto flex flex-col gap-3 pt-8">
        <Button
          fullWidth
          className="min-h-12 rounded-lg text-base font-bold"
          onClick={() => navigate('/start-word')}
        >
          Next round
        </Button>
        <Button variant="secondary" fullWidth onClick={leaveForHome}>
          Back to Home
        </Button>
      </div>
    </AppLayout>
  );
}
