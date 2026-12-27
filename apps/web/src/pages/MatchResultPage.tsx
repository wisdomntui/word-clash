import {Navigate, useNavigate} from 'react-router-dom';
import {Button} from '../components/common/Button.tsx';
import {CelebrationHeader} from '../components/common/CelebrationHeader.tsx';
import {Scoreboard} from '../components/common/Scoreboard.tsx';
import {AppLayout} from '../components/layout/AppLayout.tsx';
import {SessionPhase} from '../services/game-engine.ts';
import {
  formatMatchPoints,
  matchStandingRows,
} from '../features/match-result/standings.ts';
import {usePassAndPlay} from '../features/gameplay/usePassAndPlay.ts';
import {usePassAndPlaySetup} from '../features/game-setup/usePassAndPlaySetup.ts';

export function MatchResultPage() {
  const navigate = useNavigate();
  const {setupConfirmed} = usePassAndPlaySetup();
  const {session, lastCompletedRound, beginMatch, abandonMatch} =
    usePassAndPlay();

  if (!setupConfirmed) {
    return <Navigate to="/players" replace />;
  }

  if (session?.phase !== SessionPhase.MatchComplete) {
    if (session?.phase === SessionPhase.RoundActive) {
      return <Navigate to="/play" replace />;
    }
    if (session?.phase === SessionPhase.AwaitingRound) {
      return <Navigate to="/start-word" replace />;
    }
    if (lastCompletedRound) {
      return <Navigate to="/round-result" replace />;
    }
    return <Navigate to="/" replace />;
  }

  const winner = session.match.players.find(
    (player) => player.id === session.match.winnerId,
  );
  const rows = matchStandingRows(session.match);
  const playerIndexById = Object.fromEntries(
    session.match.players.map((player, index) => [player.id, index]),
  );

  function playAgain() {
    beginMatch();
    navigate('/start-word', {replace: true});
  }

  function leaveForHome() {
    abandonMatch();
    navigate('/', {replace: true});
  }

  return (
    <AppLayout className="gap-5 pt-4">
      <CelebrationHeader
        variant="crown"
        title={winner ? `${winner.name} Wins!` : 'Match Complete!'}
        subtitle="Final Scores"
        titleClassName="text-warning"
      />

      <Scoreboard
        rows={rows}
        playerIndexById={playerIndexById}
        formatPoints={formatMatchPoints}
        highlightLeader
      />

      <div className="mt-auto flex flex-col gap-3 pt-8">
        <Button
          fullWidth
          className="min-h-12 rounded-lg text-base font-bold"
          onClick={playAgain}
        >
          Play Again
        </Button>
        <Button
          variant="secondary"
          fullWidth
          className="min-h-12 rounded-lg !border-primary text-base font-bold !text-primary"
          onClick={leaveForHome}
        >
          Back to Home
        </Button>
      </div>
    </AppLayout>
  );
}
