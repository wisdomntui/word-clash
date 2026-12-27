import {classNames} from '../../../utils/classNames.ts';

export type TurnTimerProps = {
  remainingSeconds: number;
  durationSeconds: number;
  paused: boolean;
};

const RADIUS = 34;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function TurnTimer({
  remainingSeconds,
  durationSeconds,
  paused,
}: TurnTimerProps) {
  const duration = Math.max(durationSeconds, 1);
  const progress = Math.min(1, Math.max(0, remainingSeconds / duration));
  const urgent = remainingSeconds <= 5;
  const offset = CIRCUMFERENCE * (1 - progress);

  return (
    <div
      className="relative mx-auto size-24"
      role="timer"
      aria-live={urgent ? 'polite' : 'off'}
      aria-label={
        paused
          ? `Timer paused with ${remainingSeconds} seconds left`
          : `${remainingSeconds} seconds left`
      }
    >
      <svg viewBox="0 0 80 80" className="size-24 -rotate-90" aria-hidden>
        <circle
          cx="40"
          cy="40"
          r={RADIUS}
          fill="none"
          className="stroke-border"
          strokeWidth="6"
        />
        <circle
          cx="40"
          cy="40"
          r={RADIUS}
          fill="none"
          className={urgent ? 'stroke-warning' : 'stroke-accent'}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={classNames(
            'text-3xl font-bold tabular-nums',
            urgent ? 'text-warning' : 'text-text',
          )}
        >
          {remainingSeconds}
        </span>
        {paused ? (
          <span className="text-[0.65rem] font-semibold uppercase tracking-wide text-text-muted">
            Paused
          </span>
        ) : urgent ? (
          <span className="text-[0.65rem] font-semibold uppercase tracking-wide text-warning">
            Hurry
          </span>
        ) : null}
      </div>
    </div>
  );
}
