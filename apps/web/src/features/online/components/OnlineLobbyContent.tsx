import {useState} from 'react';
import {Avatar} from '../../../components/common/Avatar.tsx';
import {Button} from '../../../components/common/Button.tsx';
import {SegmentedControl} from '../../../components/common/SegmentedControl.tsx';
import {
  StopwatchIcon,
  TrophyIcon,
} from '../../game-setup/components/SetupIcons.tsx';
import {CopyIcon} from './OnlineIcons.tsx';
import {ReadySwitch} from './ReadySwitch.tsx';
import {classNames} from '../../../utils/classNames.ts';
import {playerAvatarTone} from '../../../utils/player-tones.ts';
import type {RoomDto} from '../../../types/online-api.ts';
import {
  ROUND_OPTIONS,
  TURN_SECONDS_OPTIONS,
  type RoundsToPlay,
  type TurnSeconds,
} from '../../../types/online-api.ts';
import {
  canHostStartRoom,
  sortLobbyMembers,
} from '../utils/lobby.ts';

const roundOptions = ROUND_OPTIONS.map((value) => ({
  value: String(value),
  label: String(value),
}));

const turnOptions = TURN_SECONDS_OPTIONS.map((value) => ({
  value: String(value),
  label: `${value}s`,
}));

const setupCardClassName =
  'flex items-start gap-3 rounded-lg bg-surface px-4 py-3.5 shadow-sm';

export type OnlineLobbyContentProps = {
  room: RoomDto;
  playerId: string;
  isHost: boolean;
  busy: boolean;
  actionError: string | null;
  onSetReady: (ready: boolean) => void;
  onUpdateSettings: (body: {
    roundsToPlay?: RoundsToPlay;
    turnSeconds?: TurnSeconds;
  }) => void;
  onStartMatch: () => void;
};

function StatusBadge({ready}: {ready: boolean}) {
  return (
    <span
      className={classNames(
        'shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold',
        ready
          ? 'bg-success/15 text-success'
          : 'bg-surface-muted text-text-muted',
      )}
    >
      {ready ? 'Ready' : 'Not ready'}
    </span>
  );
}

export function OnlineLobbyContent({
  room,
  playerId,
  isHost,
  busy,
  actionError,
  onSetReady,
  onUpdateSettings,
  onStartMatch,
}: OnlineLobbyContentProps) {
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const members = sortLobbyMembers(room.members);
  const canStart = isHost && canHostStartRoom(room);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(room.code);
      setCopyMessage('Copied!');
      window.setTimeout(() => setCopyMessage(null), 2000);
    } catch {
      setCopyMessage('Copy failed');
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-lg bg-surface px-4 py-5 text-center shadow-sm">
        <p className="text-sm font-medium text-text-muted">Room Code</p>
        <p className="mt-1 font-mono text-3xl font-bold tracking-[0.2em] text-text">
          {room.code}
        </p>
        <Button
          variant="secondary"
          className="mt-4 min-h-11 rounded-full px-5 text-sm font-semibold"
          onClick={() => {
            void handleCopy();
          }}
        >
          <CopyIcon className="!size-5 text-primary" />
          Copy
        </Button>
        {copyMessage ? (
          <p className="mt-2 text-xs text-success" role="status">
            {copyMessage}
          </p>
        ) : null}
      </div>

      {isHost ? (
        <>
          <div
            className={classNames(
              setupCardClassName,
              busy && 'pointer-events-none opacity-60',
            )}
          >
            <TrophyIcon className="mt-0.5" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <p className="text-sm font-semibold text-text">Number of Rounds</p>
              <SegmentedControl
                appearance="setup"
                fullWidth
                ariaLabel="Number of rounds"
                options={roundOptions}
                value={String(room.settings.roundsToPlay)}
                onChange={(value) => {
                  const rounds = ROUND_OPTIONS.find(
                    (option) => String(option) === value,
                  );
                  if (rounds) {
                    onUpdateSettings({roundsToPlay: rounds});
                  }
                }}
              />
            </div>
          </div>
          <div
            className={classNames(
              setupCardClassName,
              busy && 'pointer-events-none opacity-60',
            )}
          >
            <StopwatchIcon className="mt-0.5" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <p className="text-sm font-semibold text-text">Turn Time</p>
              <SegmentedControl
                appearance="setup"
                fullWidth
                ariaLabel="Turn time"
                options={turnOptions}
                value={String(room.settings.turnSeconds)}
                onChange={(value) => {
                  const seconds = TURN_SECONDS_OPTIONS.find(
                    (option) => String(option) === value,
                  );
                  if (seconds) {
                    onUpdateSettings({turnSeconds: seconds});
                  }
                }}
              />
            </div>
          </div>
        </>
      ) : (
        <div className={classNames(setupCardClassName, 'items-center')}>
          <TrophyIcon className="mt-0.5 text-warning" />
          <p className="text-sm font-semibold text-text">
            Rounds: {room.settings.roundsToPlay} • Turn time:{' '}
            {room.settings.turnSeconds}s
          </p>
        </div>
      )}

      <h2 className="pt-1 text-sm font-bold text-text">
        Players ({members.length})
      </h2>

      <ul className="flex flex-col gap-2">
        {members.map((member, index) => {
          const isSelf = member.playerId === playerId;
          const displayName = isSelf
            ? `${member.displayName} (You)`
            : member.displayName;

          return (
            <li
              key={member.playerId}
              className="flex min-h-14 items-center gap-3 rounded-lg bg-surface px-3 py-2 shadow-sm"
            >
              <Avatar
                name={member.displayName}
                colorClassName={playerAvatarTone(index)}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-text">
                    {displayName}
                  </span>
                  {member.isHost ? (
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
                      Host
                    </span>
                  ) : null}
                </div>
              </div>
              {isSelf ? (
                <ReadySwitch
                  checked={member.isReady}
                  disabled={busy}
                  onChange={onSetReady}
                />
              ) : (
                <StatusBadge ready={member.isReady} />
              )}
            </li>
          );
        })}
      </ul>

      {actionError ? (
        <p role="alert" className="text-sm text-danger">
          {actionError}
        </p>
      ) : null}

      <div className="mt-auto pt-6">
        {isHost ? (
          <Button
            fullWidth
            loading={busy}
            disabled={!canStart}
            className="min-h-12 rounded-xl text-base font-bold"
            onClick={onStartMatch}
          >
            Start Game
          </Button>
        ) : (
          <Button
            fullWidth
            disabled
            className="min-h-12 rounded-xl text-base font-bold"
          >
            Waiting for host
          </Button>
        )}
      </div>
    </div>
  );
}