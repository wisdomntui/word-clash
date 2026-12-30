import {useId} from 'react';
import {classNames} from '../../../utils/classNames.ts';

export type ReadySwitchProps = {
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
};

export function ReadySwitch({
  checked,
  disabled = false,
  onChange,
  label = "I'm ready",
}: ReadySwitchProps) {
  const labelId = useId();
  return (
    <div
      className={classNames(
        'inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text',
        disabled && 'opacity-50',
      )}
    >
      <span id={labelId} className="whitespace-nowrap">
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={classNames(
          'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          checked ? 'bg-primary' : 'bg-surface-muted',
          disabled && 'cursor-not-allowed',
        )}
      >
        <span
          className={classNames(
            'inline-block size-5 translate-x-1 rounded-full bg-white shadow-sm transition-transform',
            checked && 'translate-x-6',
          )}
        />
      </button>
    </div>
  );
}