import {useEffect} from 'react';
import {Link, useNavigate, useSearchParams} from 'react-router-dom';
import {Button} from '../components/common/Button.tsx';
import {buttonSurfaceClassName} from '../components/common/buttonStyles.ts';
import {ChevronLeftIcon} from '../features/game-setup/components/SetupIcons.tsx';
import {HourglassIcon} from '../features/online/components/OnlineIcons.tsx';
import {OnlineSessionGate} from '../features/online/components/OnlineSessionGate.tsx';
import {onlineMatchPathForSession} from '../features/online/utils/match-routes.ts';
import {useOnlineMatch} from '../hooks/useOnlineMatch.ts';
import {classNames} from '../utils/classNames.ts';
import {AppLayout} from '../components/layout/AppLayout.tsx';

const homeOutlineButtonClass = classNames(
  buttonSurfaceClassName({
    variant: 'secondary',
    fullWidth: true,
    className: 'min-h-12 rounded-full border text-base font-bold',
  }),
  'border-primary bg-surface !text-primary hover:bg-surface-muted',
  'dark:border-primary dark:bg-transparent dark:!text-white dark:hover:bg-white/10',
);

export function OnlineStartingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roomCode = searchParams.get('code')?.trim().toUpperCase() ?? '';
  const {
    bootstrapFromRoomCode,
    bootstrapStatus,
    loadError,
    session,
    lastCompletedRound,
  } = useOnlineMatch();
  useEffect(() => {
    if (!roomCode) {
      return;
    }
    void bootstrapFromRoomCode(roomCode);
  }, [bootstrapFromRoomCode, roomCode]);

  useEffect(() => {
    if (bootstrapStatus !== 'ready' || !session) {
      return;
    }
    const path = onlineMatchPathForSession(session, lastCompletedRound);
    navigate(path, {replace: true});
  }, [
    bootstrapStatus,
    lastCompletedRound,
    navigate,
    session,
  ]);

  const missingCode = !roomCode;
  const showBootstrapError = bootstrapStatus === 'error' || missingCode;
  const bootstrapMessage = missingCode
    ? 'Room code is missing from the link.'
    : loadError;

  function retryBootstrap() {
    if (!roomCode) {
      return;
    }
    void bootstrapFromRoomCode(roomCode);
  }

  return (
    <OnlineSessionGate>
      <AppLayout className="pt-1">
        <Link
          to="/"
          aria-label="Back to Home"
          className={classNames(
            'inline-flex size-11 items-center justify-center rounded-md text-text',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          )}
        >
          <ChevronLeftIcon />
        </Link>

        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-2 pb-8 pt-10 text-center">
          <div
            className="inline-flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary"
            aria-hidden
          >
            <HourglassIcon className="!size-8" />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-text">
              Starting match…
            </h1>
            <p className="text-sm text-text-muted">Getting everyone ready.</p>
            {roomCode ? (
              <p className="text-xs text-text-muted">Room {roomCode}</p>
            ) : null}
          </div>
          {showBootstrapError ? (
            <div
              role="alert"
              className="flex w-full max-w-sm flex-col gap-3 text-sm text-text"
            >
              <p>{bootstrapMessage}</p>
              {roomCode ? (
                <Button
                  variant="secondary"
                  className="min-h-11 self-center"
                  onClick={retryBootstrap}
                >
                  Retry
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="mt-auto pb-2">
          <Link to="/" className={homeOutlineButtonClass}>
            Back to Home
          </Link>
        </div>
      </AppLayout>
    </OnlineSessionGate>
  );
}