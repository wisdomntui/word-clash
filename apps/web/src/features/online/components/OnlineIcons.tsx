import {classNames} from '../../../utils/classNames.ts';

type IconProps = {
  className?: string;
};

const iconClass = 'size-6 shrink-0 text-text';

export function CopyIcon({className}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={classNames(iconClass, className)}
    >
      <rect
        x="8"
        y="8"
        width="11"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M6.5 16V6.8A2.8 2.8 0 0 1 9.3 4H16"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HourglassIcon({className}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={classNames(iconClass, className)}
    >
      <path
        d="M8 4h8v4l-4 5 4 5v4H8v-4l4-5-4-5V4Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HashIcon({className}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={classNames(iconClass, className)}
    >
      <path
        d="M10 4 8.5 9.5M14 4l1.5 5.5M6 14h12M5.5 19 7 13.5M18.5 19 17 13.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}