import {classNames} from '../../../utils/classNames.ts';

type LeaveMatchIconProps = {
  className?: string;
};

export function LeaveMatchIcon({className}: LeaveMatchIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={classNames('size-7', className)}
    >
      <path
        d="M9 21H6.8A1.8 1.8 0 0 1 5 19.2V4.8A1.8 1.8 0 0 1 6.8 3H9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 8.5 16.5 12 13 15.5M9 12h8.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}