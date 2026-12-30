import type {ReactNode} from 'react';
import {Navigate} from 'react-router-dom';
import {Button} from '../../../components/common/Button.tsx';
import {AppLayout} from '../../../components/layout/AppLayout.tsx';
import {useOnlineMatch} from '../../../hooks/useOnlineMatch.ts';
import {useOnlineMatchBootstrap} from '../../../hooks/useOnlineMatchBootstrap.ts';
import {useOnlineSessionSync} from '../../../hooks/useOnlineSessionSync.ts';
import {SessionPhase} from '../../../services/game-engine.ts';
import type {OnlineMatchRoute} from '../utils/match-routes.ts';
import {onlineMatchPathForSession} from '../utils/match-routes.ts';

type OnlineMatchPhaseGateProps = {
  expectedPath: OnlineMatchRoute;
  children: ReactNode;
};

export function OnlineMatchPhaseGate({
  expectedPath,
  children,
}: OnlineMatchPhaseGateProps) {
  const {isHost} = useOnlineMatch();
  const {
    bootstrapStatus,
    bootstrapAttempted,
    loadError,
    session,
    lastCompletedRound,
    retry,
  } = useOnlineMatchBootstrap();

  useOnlineSessionSync({
    enabled: bootstrapStatus === 'ready' && Boolean(session),
  });

  const loading =
    !bootstrapAttempted ||
    bootstrapStatus === 'loading' ||
    (bootstrapStatus === 'idle' && !session);

  if (loading) {
    return (
      <AppLayout className="items-center justify-center pt-8">
        <p className="text-sm text-text-muted" role="status">
          Loading match…
        </p>
      </AppLayout>
    );
  }

  if (bootstrapStatus === 'error' || !session) {
    return (
      <AppLayout className="px-4 pt-8">
        <div role="alert" className="flex flex-col gap-3 text-sm text-text">
          <p>
            {loadError ??
              (bootstrapAttempted && !session
                ? 'No saved match. Start from the online lobby.'
                : 'Could not load this match.')}
          </p>
          <Button
            variant="secondary"
            className="min-h-11 self-start"
            onClick={() => {
              retry();
            }}
          >
            Retry
          </Button>
        </div>
      </AppLayout>
    );
  }

  const targetPath = onlineMatchPathForSession(session, lastCompletedRound);
  if (targetPath !== expectedPath) {
    const hostAdvancingToStartWord =
      expectedPath === '/online/start-word' &&
      isHost &&
      session.phase === SessionPhase.AwaitingRound;
    if (!hostAdvancingToStartWord) {
      return <Navigate to={targetPath} replace />;
    }
  }

  return <>{children}</>;
}