import {Link} from 'react-router-dom';
import {ChevronLeftIcon} from '../../game-setup/components/SetupIcons.tsx';
import {classNames} from '../../../utils/classNames.ts';

export type GameplayHeaderProps = {
  title: string;
  onBack: () => void;
};

function SettingsGearIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className="size-6">
      <path
        d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M19.4 13.1c.04-.36.06-.73.06-1.1s-.02-.74-.06-1.1l1.86-1.45a.5.5 0 0 0 .12-.64l-1.76-3.05a.5.5 0 0 0-.6-.22l-2.19.88a8.2 8.2 0 0 0-1.9-1.1l-.33-2.33A.5.5 0 0 0 14.1 2h-4.2a.5.5 0 0 0-.5.42l-.33 2.33c-.68.27-1.32.64-1.9 1.1l-2.19-.88a.5.5 0 0 0-.6.22L2.62 8.24a.5.5 0 0 0 .12.64L4.6 10.3c-.04.36-.06.73-.06 1.1s.02.74.06 1.1L2.74 14.0a.5.5 0 0 0-.12.64l1.76 3.05c.13.23.4.32.64.22l2.19-.88c.58.46 1.22.83 1.9 1.1l.33 2.33c.05.24.26.42.5.42h4.2c.24 0 .45-.18.5-.42l.33-2.33c.68-.27 1.32-.64 1.9-1.1l2.19.88c.24.1.51 0 .64-.22l1.76-3.05a.5.5 0 0 0-.12-.64L19.4 13.1Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GameplayHeader({title, onBack}: GameplayHeaderProps) {
  return (
    <header className="flex items-center gap-2 py-1">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back"
        className={classNames(
          'inline-flex size-11 items-center justify-center rounded-md text-text',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        )}
      >
        <ChevronLeftIcon />
      </button>
      <h1 className="flex-1 text-center text-base font-bold tracking-tight text-text">
        {title}
      </h1>
      <Link
        to="/settings"
        state={{from: '/play'}}
        aria-label="Settings"
        className={classNames(
          'inline-flex size-11 items-center justify-center rounded-md text-text',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        )}
      >
        <SettingsGearIcon />
      </Link>
    </header>
  );
}
