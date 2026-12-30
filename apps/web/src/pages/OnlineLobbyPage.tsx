import {useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {buttonSurfaceClassName} from '../components/common/buttonStyles.ts';
import {ChevronLeftIcon} from '../features/game-setup/components/SetupIcons.tsx';
import {LeaveLobbyDialog} from '../features/online/components/LeaveLobbyDialog.tsx';
import {OnlineLobbyContent} from '../features/online/components/OnlineLobbyContent.tsx';
import {OnlineSessionGate} from '../features/online/components/OnlineSessionGate.tsx';
import {classNames} from '../utils/classNames.ts';
import {AppLayout} from '../components/layout/AppLayout.tsx';
import {useOnlinePlayer} from '../hooks/useOnlinePlayer.ts';
import {useRoomLobby} from '../hooks/useRoomLobby.ts';

export function OnlineLobbyPage() {
  const {code: routeCode} = useParams<{code: string}>();
  const navigate = useNavigate();
  const {player} = useOnlinePlayer();
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [leaveError, setLeaveError] = useState<string | null>(null);
  const {
    room,
    loading,
    loadError,
    pollError,
    actionError,
    busy,
    isHost,
    setReady,
    updateSettings,
    startMatch,
    leaveRoom,
  } = useRoomLobby(routeCode ?? '');

  async function handleConfirmLeave() {
    setLeaveError(null);
    const result = await leaveRoom();
    if (result.ok) {
      setLeaveOpen(false);
      navigate('/online', {replace: true});
      return;
    }
    setLeaveError(result.message);
  }

  return (
    <OnlineSessionGate>
      <AppLayout className="pt-1">
        <header className="flex flex-col gap-5 pb-5">
          <button
            type="button"
            aria-label="Back"
            onClick={() => {
              setLeaveError(null);
              setLeaveOpen(true);
            }}
            className={classNames(
              'inline-flex size-11 items-center justify-center rounded-md text-text',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
            )}
          >
            <ChevronLeftIcon />
          </button>
          <div className="flex flex-col gap-1">
            <h1 className="text-[1.75rem] font-bold tracking-tight text-text">
              Game Lobby
            </h1>
            <p className="text-sm text-text-muted">
              Share the room code with your friends.
            </p>
          </div>
        </header>

        {loading && !room ? (
          <p className="text-sm text-text-muted" role="status">
            Loading lobby…
          </p>
        ) : null}

        {pollError && room ? (
          <p className="mb-3 text-sm text-warning" role="status">
            {pollError}
          </p>
        ) : null}

        {loadError ? (
          <div className="flex flex-col gap-4">
            <p role="alert" className="text-sm text-danger">
              {loadError}
            </p>
            <Link
              to="/online"
              className={buttonSurfaceClassName({
                variant: 'secondary',
                fullWidth: true,
                className: 'min-h-11 rounded-xl text-center font-semibold',
              })}
            >
              Back to Play Online
            </Link>
          </div>
        ) : null}

        {room && player ? (
          <OnlineLobbyContent
            room={room}
            playerId={player.id}
            isHost={isHost}
            busy={busy}
            actionError={actionError}
            onSetReady={(ready) => {
              void setReady(ready);
            }}
            onUpdateSettings={(body) => {
              void updateSettings(body);
            }}
            onStartMatch={() => {
              void startMatch();
            }}
          />
        ) : null}

        <LeaveLobbyDialog
          open={leaveOpen}
          error={leaveError}
          onStay={() => {
            setLeaveOpen(false);
            setLeaveError(null);
          }}
          onLeave={() => {
            void handleConfirmLeave();
          }}
        />
      </AppLayout>
    </OnlineSessionGate>
  );
}