import {Link} from 'react-router-dom';
import {buttonSurfaceClassName} from '../components/common/buttonStyles.ts';
import {SetupScreenHeader} from '../features/game-setup/components/SetupScreenHeader.tsx';
import {OnlineSessionGate} from '../features/online/components/OnlineSessionGate.tsx';
import {classNames} from '../utils/classNames.ts';
import {AppLayout} from '../components/layout/AppLayout.tsx';

const primaryActionClass = buttonSurfaceClassName({
  variant: 'primary',
  fullWidth: true,
  className: 'min-h-12 rounded-xl text-base font-bold',
});

const secondaryActionClass = classNames(
  buttonSurfaceClassName({
    variant: 'secondary',
    fullWidth: true,
    className: 'min-h-12 rounded-xl border text-base font-bold',
  }),
  'border-primary bg-surface !text-primary hover:bg-surface-muted',
  'dark:border-primary dark:bg-transparent dark:!text-white dark:hover:bg-white/10',
);

export function OnlineHubPage() {
  return (
    <OnlineSessionGate>
      <AppLayout className="pt-1">
        <SetupScreenHeader
          title="Play Online"
          subtitle="Create a room or join with a code."
          backTo="/"
        />

        <div className="flex flex-col gap-3 pt-2">
          <Link to="/online/create" className={primaryActionClass}>
            Create a game
          </Link>
          <Link to="/online/join" className={secondaryActionClass}>
            Join with code
          </Link>
        </div>
      </AppLayout>
    </OnlineSessionGate>
  );
}