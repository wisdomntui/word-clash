import {classNames} from '../../utils/classNames.ts';

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

export type SegmentedControlProps<T extends string> = {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  fullWidth?: boolean;
  appearance?: 'default' | 'setup';
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
  fullWidth = false,
  appearance = 'default',
}: SegmentedControlProps<T>) {
  const isSetup = appearance === 'setup';

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={classNames(
        isSetup
          ? 'flex rounded-md bg-surface-muted p-1'
          : 'inline-flex rounded-md border border-border bg-surface p-0.5',
        fullWidth && 'w-full',
        className,
      )}
    >
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={classNames(
              'rounded-sm text-sm font-medium',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              isSetup
                ? 'min-h-11 flex-1 px-2'
                : 'min-h-11 min-w-[4.5rem] px-3',
              selected
                ? 'bg-primary text-white'
                : 'text-text-muted hover:text-text',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}