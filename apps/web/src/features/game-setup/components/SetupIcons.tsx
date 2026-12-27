import {classNames} from '../../../utils/classNames.ts';

type IconProps = {
  className?: string;
};

const iconClass = 'size-6 shrink-0 text-text';

export function TrophyIcon({className}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={classNames(iconClass, 'text-warning', className)}
    >
      <path
        d="M8 4h8v3.2c0 2.4-1.7 4.4-4 4.8-2.3-.4-4-2.4-4-4.8V4Z"
        fill="currentColor"
      />
      <path
        d="M8 5.5H5.8A2.3 2.3 0 0 0 8 9.2M16 5.5h2.2A2.3 2.3 0 0 1 16 9.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M12 12v2.2M9.5 19h5M10.2 16.8h3.6c.4 1.3 1.2 2.2 2.2 2.2H8c1 0 1.8-.9 2.2-2.2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CalendarIcon({className}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={classNames(iconClass, className)}
    >
      <rect
        x="4"
        y="5.5"
        width="16"
        height="14"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M8 4v3.2M16 4v3.2M4 10h16"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StopwatchIcon({className}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={classNames(iconClass, className)}
    >
      <circle cx="12" cy="13.2" r="6.4" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M12 13.2V10M10 4.8h4M12 4.8v1.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PlayersIcon({className}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={classNames(iconClass, className)}
    >
      <circle cx="9" cy="9" r="2.4" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="15.4" cy="9.4" r="2" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M4.8 17.6c.5-2.3 2.3-3.6 4.2-3.6s3.7 1.3 4.2 3.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M14.2 14.4c1.5.2 2.8 1.2 3.3 3.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ChevronLeftIcon({className}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={classNames('size-6', className)}
    >
      <path
        d="M14.5 5.5 8 12l6.5 6.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronRightIcon({className}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={classNames('size-5 text-text-muted', className)}
    >
      <path
        d="M9.5 5.5 16 12l-6.5 6.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CloseIcon({className}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={classNames('size-4', className)}
    >
      <path
        d="M7 7l10 10M17 7 7 17"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PlusIcon({className}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={classNames('size-5', className)}
    >
      <path
        d="M12 6v12M6 12h12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
