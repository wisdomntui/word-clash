import {Navigate, useNavigate} from 'react-router-dom';
import {Button} from '../components/Button.tsx';
import {AppLayout} from '../layout/AppLayout.tsx';
import {SessionPhase} from '../lib/game-engine.ts';
import {usePassAndPlay} from '../pass-and-play/usePassAndPlay.ts';
import {usePassAndPlaySetup} from '../pass-and-play/usePassAndPlaySetup.ts';

/** Temporary match-complete screen until Phase 3.5. */
export function MatchResultPlaceholderPage() {
  const navigate = useNavigate();
  const {setupConfirmed} = usePassAndPlaySetup();
  const {session, abandonMatch} = usePassAndPlay();

  if (!setupConfirmed) {
    return <Navigate to="/players" replace />;
  }

  if (session?.phase !== SessionPhase.MatchComplete) {
    return <Navigate to="/" replace />;
  }

  const winner = session.match.players.find(
    (player) => player.id === session.match.winnerId,
  );

  function leaveForHome() {
    abandonMatch();
    navigate('/', {replace: true});
  }

  return (
    <AppLayout title="Match complete" className="gap-4 pt-4">
      <p className="text-sm text-text-muted">
        Full match results arrive in the next step.
      </p>
      <p className="text-lg font-semibold text-text">
        {winner ? `${winner.name} wins the match.` : 'The match is complete.'}
      </p>
      <div className="mt-auto pt-8">
        <Button
          fullWidth
          className="min-h-12 rounded-lg text-base font-bold"
          onClick={leaveForHome}
        >
          Back to Home
        </Button>
      </div>
    </AppLayout>
  );
}
