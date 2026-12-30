import {useNavigate} from 'react-router-dom';
import {Button} from '../components/common/Button.tsx';
import {CelebrationHeader} from '../components/common/CelebrationHeader.tsx';
import {Scoreboard} from '../components/common/Scoreboard.tsx';
import {OnlineMatchPhaseGate} from '../features/online/components/OnlineMatchPhaseGate.tsx';
import {OnlineSessionGate} from '../features/online/components/OnlineSessionGate.tsx';
import {matchDtoToMatchState} from '../features/online/utils/round-dto.ts';
import {
  formatMatchPoints,
  matchStandingRows,
} from '../features/match-result/standings.ts';
import {useOnlineMatch} from '../hooks/useOnlineMatch.ts';
import {AppLayout} from '../components/layout/AppLayout.tsx';
import {SessionPhase} from '../services/game-engine.ts';

function OnlineMatchResultScreen() {
  const navigate = useNavigate();
  const {session, clearMatch, pollError} = useOnlineMatch();

  if (!session || session.phase !== SessionPhase.MatchComplete) {
    return (
      <AppLayout className="items-center justify-center px-4 pt-8">
        <p className="text-center text-sm text-text-muted" role="status">
          Match results are not ready yet.
        </p>
        {pollError ? (
          <p className="mt-2 text-center text-xs text-warning" role="status">
            {pollError}
          </p>
        ) : null}
      </AppLayout>
    );
  }

  const winner = session.match.players.find(
    (player) => player.id === session.match.winnerId,
  );
  const rows = matchStandingRows(matchDtoToMatchState(session.match));
  const playerIndexById = Object.fromEntries(
    session.match.players.map((player, index) => [player.id, index]),
  );

  function leaveForHome() {
    clearMatch();
    navigate('/', {replace: true});
  }

  return (
    <AppLayout className="gap-5 pt-4">
      {pollError ? (
        <p className="text-xs text-warning" role="status">
          {pollError}
        </p>
      ) : null}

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

      <div className="mt-auto pt-8">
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

export function OnlineMatchResultPage() {
  return (
    <OnlineSessionGate>
      <OnlineMatchPhaseGate expectedPath="/online/match-result">
        <OnlineMatchResultScreen />
      </OnlineMatchPhaseGate>
    </OnlineSessionGate>
  );
}