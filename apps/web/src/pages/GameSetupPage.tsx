import {Link, useNavigate} from 'react-router-dom';
import {Button} from '../components/common/Button.tsx';
import {SegmentedControl} from '../components/common/SegmentedControl.tsx';
import {
  CalendarIcon,
  ChevronRightIcon,
  PlayersIcon,
  StopwatchIcon,
  TrophyIcon,
} from '../features/game-setup/components/SetupIcons.tsx';
import {SetupScreenHeader} from '../features/game-setup/components/SetupScreenHeader.tsx';
import {classNames} from '../utils/classNames.ts';
import {AppLayout} from '../components/layout/AppLayout.tsx';
import {usePassAndPlaySetup} from '../features/game-setup/usePassAndPlaySetup.ts';
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  ROUND_OPTIONS,
  TURN_SECONDS_OPTIONS,
} from '../features/game-setup/setup-types.ts';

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

export function GameSetupPage() {
  const navigate = useNavigate();
  const {setup, setRoundsToPlay, setTurnSeconds} = usePassAndPlaySetup();

  return (
    <AppLayout className="pt-1">
      <SetupScreenHeader
        title="Play a Game"
        subtitle="Set up a new game."
        backTo="/"
      />

      <div className="flex flex-col gap-3">
        <div className={setupCardClassName}>
          <TrophyIcon className="mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-text">Game Mode</p>
            <p className="text-sm text-text-muted">Pass & Play</p>
          </div>
          <ChevronRightIcon className="mt-1" />
        </div>

        <div className={setupCardClassName}>
          <CalendarIcon className="mt-0.5" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p className="text-sm font-semibold text-text">Number of Rounds</p>
            <SegmentedControl
              appearance="setup"
              fullWidth
              ariaLabel="Number of rounds"
              options={roundOptions}
              value={String(setup.roundsToPlay)}
              onChange={(value) => {
                const rounds = ROUND_OPTIONS.find(
                  (option) => String(option) === value,
                );
                if (rounds) {
                  setRoundsToPlay(rounds);
                }
              }}
            />
          </div>
        </div>

        <div className={setupCardClassName}>
          <StopwatchIcon className="mt-0.5" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p className="text-sm font-semibold text-text">Turn Time</p>
            <SegmentedControl
              appearance="setup"
              fullWidth
              ariaLabel="Turn time"
              options={turnOptions}
              value={String(setup.turnSeconds)}
              onChange={(value) => {
                const turnSeconds = TURN_SECONDS_OPTIONS.find(
                  (option) => String(option) === value,
                );
                if (turnSeconds) {
                  setTurnSeconds(turnSeconds);
                }
              }}
            />
          </div>
        </div>

        <Link
          to="/players"
          className={classNames(
            setupCardClassName,
            'items-center',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          )}
        >
          <PlayersIcon />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-text">Players</p>
            <p className="text-sm text-text-muted">
              {MIN_PLAYERS} – {MAX_PLAYERS} players
            </p>
          </div>
          <ChevronRightIcon />
        </Link>
      </div>

      <div className="mt-auto pt-8">
        <Button
          fullWidth
          className="min-h-12 rounded-lg text-base font-bold"
          onClick={() => navigate('/players')}
        >
          Continue
        </Button>
      </div>
    </AppLayout>
  );
}
