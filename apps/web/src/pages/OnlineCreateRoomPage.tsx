import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Button} from '../components/common/Button.tsx';
import {SegmentedControl} from '../components/common/SegmentedControl.tsx';
import {
  persistPreferredDisplayName,
  readPreferredDisplayName,
} from '../config/online-display-name.ts';
import {
  PlayersIcon,
  StopwatchIcon,
  TrophyIcon,
} from '../features/game-setup/components/SetupIcons.tsx';
import {SetupScreenHeader} from '../features/game-setup/components/SetupScreenHeader.tsx';
import {OnlineFieldCard} from '../features/online/components/OnlineFieldCard.tsx';
import {OnlineSessionGate} from '../features/online/components/OnlineSessionGate.tsx';
import {
  mapCreateRoomError,
  validateDisplayName,
} from '../features/online/utils/online-form.ts';
import {classNames} from '../utils/classNames.ts';
import {AppLayout} from '../components/layout/AppLayout.tsx';
import {useOnlinePlayer} from '../hooks/useOnlinePlayer.ts';
import {
  ROUND_OPTIONS,
  TURN_SECONDS_OPTIONS,
  type RoundsToPlay,
  type TurnSeconds,
} from '../types/online-api.ts';

const roundOptions = ROUND_OPTIONS.map((value) => ({
  value: String(value),
  label: String(value),
}));

const turnOptions = TURN_SECONDS_OPTIONS.map((value) => ({
  value: String(value),
  label: `${value}s`,
}));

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

export function OnlineCreateRoomPage() {
  const navigate = useNavigate();
  const {player, ensureGuest} = useOnlinePlayer();
  const [displayName, setDisplayName] = useState(() =>
    initialDisplayName(player?.displayName),
  );
  const [roundsToPlay, setRoundsToPlay] = useState<RoundsToPlay>(5);
  const [turnSeconds, setTurnSeconds] = useState<TurnSeconds>(15);
  const [nameError, setNameError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleCreateRoom() {
    const nameValidation = validateDisplayName(displayName);
    if (nameValidation) {
      setNameError(nameValidation);
      return;
    }
    setNameError(null);
    setSubmitError(null);
    setLoading(true);

    try {
      const trimmed = displayName.trim();
      persistPreferredDisplayName(trimmed);
      const {api} = await ensureGuest(trimmed);
      const {room} = await api.createRoom({roundsToPlay, turnSeconds});
      navigate(`/online/lobby/${room.code}`, {replace: true});
    } catch (error) {
      setSubmitError(mapCreateRoomError(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <OnlineSessionGate>
      <AppLayout className="pt-1">
        <SetupScreenHeader
          title="Create Online Game"
          subtitle="Set up a new online game and invite others to join."
          backTo="/online"
        />

        <div className="flex flex-col gap-3">
          <OnlineFieldCard icon={<PlayersIcon />} label="Your Name">
            <input
              id="online-create-display-name"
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
                nameError ? 'online-create-display-name-error' : undefined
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
              id="online-create-display-name-error"
              role="alert"
              className="px-1 text-sm text-danger"
            >
              {nameError}
            </p>
          ) : null}

          <OnlineFieldCard icon={<TrophyIcon className="mt-0.5" />} label="Number of Rounds">
            <SegmentedControl
              appearance="setup"
              fullWidth
              className="mt-2"
              ariaLabel="Number of rounds"
              options={roundOptions}
              value={String(roundsToPlay)}
              onChange={(value) => {
                const rounds = ROUND_OPTIONS.find(
                  (option) => String(option) === value,
                );
                if (rounds) {
                  setRoundsToPlay(rounds);
                }
              }}
            />
          </OnlineFieldCard>

          <OnlineFieldCard icon={<StopwatchIcon className="mt-0.5" />} label="Turn Time">
            <SegmentedControl
              appearance="setup"
              fullWidth
              className="mt-2"
              ariaLabel="Turn time"
              options={turnOptions}
              value={String(turnSeconds)}
              onChange={(value) => {
                const seconds = TURN_SECONDS_OPTIONS.find(
                  (option) => String(option) === value,
                );
                if (seconds) {
                  setTurnSeconds(seconds);
                }
              }}
            />
          </OnlineFieldCard>
        </div>

        {submitError ? (
          <p role="alert" className="mt-4 text-sm text-danger">
            {submitError}
          </p>
        ) : null}

        <div className="mt-auto pt-8">
          <Button
            fullWidth
            loading={loading}
            className="min-h-12 rounded-xl text-base font-bold"
            onClick={() => {
              void handleCreateRoom();
            }}
          >
            Create Room
          </Button>
        </div>
      </AppLayout>
    </OnlineSessionGate>
  );
}