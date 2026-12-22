import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Avatar} from '../components/Avatar.tsx';
import {Button} from '../components/Button.tsx';
import {CloseIcon, PlusIcon} from '../components/setup/SetupIcons.tsx';
import {SetupScreenHeader} from '../components/setup/SetupScreenHeader.tsx';
import {classNames} from '../lib/classNames.ts';
import {AppLayout} from '../layout/AppLayout.tsx';
import {validatePlayerSetup} from '../pass-and-play/setup-validation.ts';
import {usePassAndPlay} from '../pass-and-play/usePassAndPlay.ts';
import {usePassAndPlaySetup} from '../pass-and-play/usePassAndPlaySetup.ts';
import {MAX_PLAYERS, MIN_PLAYERS} from '../pass-and-play/setup-types.ts';

const avatarTones = [
  'bg-primary/15 text-primary',
  'bg-warning/15 text-warning',
  'bg-accent/20 text-text',
  'bg-success/15 text-success',
  'bg-danger/15 text-danger',
  'bg-surface-muted text-text',
] as const;

export function PlayerSetupPage() {
  const navigate = useNavigate();
  const {setup, setPlayerName, addPlayer, removePlayer, confirmSetup} =
    usePassAndPlaySetup();
  const {beginMatch} = usePassAndPlay();
  const [showErrors, setShowErrors] = useState(false);
  const validation = validatePlayerSetup(setup.players);
  const canRemove = setup.players.length > MIN_PLAYERS;
  const canAdd = setup.players.length < MAX_PLAYERS;

  function handleStartGame() {
    const result = validatePlayerSetup(setup.players);
    if (!result.valid) {
      setShowErrors(true);
      return;
    }
    confirmSetup();
    beginMatch();
    navigate('/start-word');
  }

  return (
    <AppLayout className="pt-1">
      <SetupScreenHeader
        title="Add Players"
        subtitle={`Add up to ${MAX_PLAYERS} players for this game.`}
        backTo="/setup"
      />

      <div className="flex flex-col gap-3">
        {setup.players.map((player, index) => {
          const nameError = showErrors
            ? validation.nameErrors[player.id]
            : undefined;
          const inputId = `player-name-${player.id}`;

          return (
            <div key={player.id} className="flex flex-col gap-1">
              <div className="flex min-h-14 items-center gap-3 rounded-lg bg-surface px-3 py-2 shadow-sm">
                <Avatar
                  name={player.name}
                  colorClassName={avatarTones[index % avatarTones.length]}
                />
                <label className="sr-only" htmlFor={inputId}>
                  Player {index + 1} name
                </label>
                <input
                  id={inputId}
                  value={player.name}
                  onChange={(event) =>
                    setPlayerName(player.id, event.target.value)
                  }
                  autoComplete="off"
                  aria-invalid={nameError ? true : undefined}
                  aria-describedby={nameError ? `${inputId}-error` : undefined}
                  className={classNames(
                    'min-h-11 min-w-0 flex-1 self-stretch bg-transparent text-sm font-semibold text-text',
                    'placeholder:font-medium placeholder:text-text-muted',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                  )}
                />
                <button
                  type="button"
                  onClick={() => removePlayer(player.id)}
                  disabled={!canRemove}
                  aria-label={`Remove ${player.name.trim() || `player ${index + 1}`}`}
                  className={classNames(
                    'inline-flex size-11 shrink-0 items-center justify-center rounded-full',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                    'disabled:cursor-not-allowed disabled:opacity-40',
                  )}
                >
                  <span
                    className="inline-flex size-8 items-center justify-center rounded-full bg-surface-muted text-text-muted"
                    aria-hidden
                  >
                    <CloseIcon />
                  </span>
                </button>
              </div>
              {nameError ? (
                <p
                  id={`${inputId}-error`}
                  role="alert"
                  className="px-1 text-sm text-danger"
                >
                  {nameError}
                </p>
              ) : null}
            </div>
          );
        })}

        {showErrors && validation.countError ? (
          <p role="alert" className="text-sm text-danger">
            {validation.countError}
          </p>
        ) : null}

        {canAdd ? (
          <button
            type="button"
            onClick={addPlayer}
            className={classNames(
              'flex min-h-12 items-center justify-center gap-2 rounded-lg',
              'border border-dashed border-primary bg-transparent',
              'text-sm font-semibold text-primary',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
            )}
          >
            <PlusIcon />
            Add Player
          </button>
        ) : null}
      </div>

      <div className="mt-auto pt-8">
        <Button
          fullWidth
          className="min-h-12 rounded-lg text-base font-bold"
          onClick={handleStartGame}
        >
          Start Game
        </Button>
      </div>
    </AppLayout>
  );
}
