import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {Button} from '../components/common/Button.tsx';
import {PlayersIcon} from '../features/game-setup/components/SetupIcons.tsx';
import {SetupScreenHeader} from '../features/game-setup/components/SetupScreenHeader.tsx';
import {HashIcon} from '../features/online/components/OnlineIcons.tsx';
import {OnlineFieldCard} from '../features/online/components/OnlineFieldCard.tsx';
import {OnlineSessionGate} from '../features/online/components/OnlineSessionGate.tsx';
import {
  mapJoinRoomError,
  normalizeRoomCodeInput,
  validateDisplayName,
  validateRoomCode,
} from '../features/online/utils/online-form.ts';
import {
  persistPreferredDisplayName,
  readPreferredDisplayName,
} from '../config/online-display-name.ts';
import {classNames} from '../utils/classNames.ts';
import {AppLayout} from '../components/layout/AppLayout.tsx';
import {useOnlinePlayer} from '../hooks/useOnlinePlayer.ts';

function initialDisplayName(playerName: string | undefined): string {
  if (playerName?.trim()) {
    return playerName.trim();
  }
  const preferred = readPreferredDisplayName().trim();
  if (preferred) {
    return preferred;
  }
  return 'Player 1';
}

function JoinErrorBanner({message}: {message: string}) {
  return (
    <div className="flex items-center gap-2 text-sm text-danger" role="alert">
      <span
        className="inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-danger text-[0.65rem] font-bold"
        aria-hidden
      >
        !
      </span>
      <span>{message}</span>
    </div>
  );
}

export function OnlineJoinRoomPage() {
  const navigate = useNavigate();
  const {player, ensureGuest} = useOnlinePlayer();
  const [displayName, setDisplayName] = useState(() =>
    initialDisplayName(player?.displayName),
  );
  const [roomCode, setRoomCode] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleJoinRoom() {
    const nameValidation = validateDisplayName(displayName);
    const codeValidation = validateRoomCode(roomCode);
    setNameError(nameValidation);
    setCodeError(codeValidation);
    if (nameValidation || codeValidation) {
      setSubmitError(null);
      return;
    }

    setSubmitError(null);
    setLoading(true);
    const code = normalizeRoomCodeInput(roomCode);

    try {
      const trimmed = displayName.trim();
      persistPreferredDisplayName(trimmed);
      const {api} = await ensureGuest(trimmed);
      const {room} = await api.joinRoom(code);
      navigate(`/online/lobby/${room.code}`, {replace: true});
    } catch (error) {
      setSubmitError(mapJoinRoomError(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <OnlineSessionGate>
      <AppLayout className="pt-1">
        <SetupScreenHeader
          title="Join Online Game"
          subtitle="Enter a room code to join a game."
          backTo="/online"
        />

        <div className="flex flex-col gap-3">
          <OnlineFieldCard icon={<PlayersIcon />} label="Your Name">
            <input
              id="online-join-display-name"
              value={displayName}
              onChange={(event) => {
                setDisplayName(event.target.value);
                if (nameError) {
                  setNameError(null);
                }
              }}
              autoComplete="nickname"
              aria-label="Your name"
              aria-invalid={nameError ? true : undefined}
              aria-describedby={
                nameError ? 'online-join-display-name-error' : undefined
              }
              className={classNames(
                'mt-0.5 min-h-10 w-full bg-transparent text-base font-semibold text-text',
                'placeholder:font-medium placeholder:text-text-muted',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              )}
            />
          </OnlineFieldCard>
          {nameError ? (
            <p
              id="online-join-display-name-error"
              role="alert"
              className="px-1 text-sm text-danger"
            >
              {nameError}
            </p>
          ) : null}

          <OnlineFieldCard icon={<HashIcon />} label="Room Code">
            <input
              id="online-join-room-code"
              value={roomCode}
              onChange={(event) => {
                setRoomCode(normalizeRoomCodeInput(event.target.value));
                if (codeError) {
                  setCodeError(null);
                }
                if (submitError) {
                  setSubmitError(null);
                }
              }}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              inputMode="text"
              aria-invalid={codeError ? true : undefined}
              aria-describedby={
                codeError ? 'online-join-room-code-error' : undefined
              }
              placeholder="ABCDEF"
              aria-label="Room code"
              className={classNames(
                'mt-0.5 min-h-10 w-full bg-transparent font-mono text-base font-semibold uppercase tracking-widest text-text',
                'placeholder:font-medium placeholder:tracking-normal placeholder:text-text-muted',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              )}
            />
          </OnlineFieldCard>
          {codeError ? (
            <p
              id="online-join-room-code-error"
              role="alert"
              className="px-1 text-sm text-danger"
            >
              {codeError}
            </p>
          ) : null}

          {submitError ? <JoinErrorBanner message={submitError} /> : null}
        </div>

        <div className="mt-auto flex flex-col gap-4 pt-8">
          <Button
            fullWidth
            loading={loading}
            className="min-h-12 rounded-xl text-base font-bold"
            onClick={() => {
              void handleJoinRoom();
            }}
          >
            Join Game
          </Button>
          <Link
            to="/online/create"
            className={classNames(
              'text-center text-sm font-semibold text-primary',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
            )}
          >
            Create a game
          </Link>
        </div>
      </AppLayout>
    </OnlineSessionGate>
  );
}