import {Link} from 'react-router-dom';
import {classNames} from '../../../utils/classNames.ts';
import {ChevronLeftIcon} from './SetupIcons.tsx';

export type SetupScreenHeaderProps = {
  title: string;
  subtitle: string;
  backTo: string;
};

export function SetupScreenHeader({
  title,
  subtitle,
  backTo,
}: SetupScreenHeaderProps) {
  return (
    <header className="flex flex-col gap-5 pb-5">
      <Link
        to={backTo}
        aria-label="Back"
        className={classNames(
          'inline-flex size-11 items-center justify-center rounded-md text-text',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        )}
      >
        <ChevronLeftIcon />
      </Link>
      <div className="flex flex-col gap-1">
        <h1 className="text-[1.75rem] font-bold tracking-tight text-text">
          {title}
        </h1>
        <p className="text-sm text-text-muted">{subtitle}</p>
      </div>
    </header>
  );
}
