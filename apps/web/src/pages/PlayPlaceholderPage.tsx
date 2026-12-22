import {useState} from 'react';
import {Navigate} from 'react-router-dom';
import {Button} from '../components/Button.tsx';
import {AppLayout} from '../layout/AppLayout.tsx';
import {SessionPhase} from '../lib/game-engine.ts';
import {usePassAndPlay} from '../pass-and-play/usePassAndPlay.ts';
import {usePassAndPlaySetup} from '../pass-and-play/usePassAndPlaySetup.ts';

/** Placeholder until Phase 3.4 gameplay is implemented. */
export function PlayPlaceholderPage() {
  const {setupConfirmed} = usePassAndPlaySetup();
  const {session, abandonMatch} = usePassAndPlay();
  const [leaving, setLeaving] = useState(false);
  const round = session?.currentRound ?? null;

  if (leaving) {
    return <Navigate to="/" replace />;
  }

  if (!setupConfirmed) {
    return <Navigate to="/players" replace />;
  }

  if (session?.phase !== SessionPhase.RoundActive || !round) {
    return <Navigate to="/start-word" replace />;
  }

  const activePlayer = round.players[round.activePlayerIndex];

  function leaveForHome() {
    setLeaving(true);
    abandonMatch();
  }

  return (
    <AppLayout
      title="Round"
      showBack
      onBack={leaveForHome}
      className="gap-4 pt-4"
    >
      <p className="text-sm text-text-muted">
        Gameplay arrives in the next step. The round has started with the
        host-entered word.
      </p>
      <p className="text-3xl font-bold tracking-wide text-text">
        {round.currentWord}
      </p>
      <p className="text-sm text-text">
        {activePlayer ? `${activePlayer.name} goes first.` : null}
      </p>
      <Button variant="secondary" fullWidth onClick={leaveForHome}>
        Back to Home
      </Button>
    </AppLayout>
  );
}
