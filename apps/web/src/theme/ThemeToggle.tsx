import {useTheme} from './useTheme.ts';
import type {Theme} from './theme.ts';

const options: {value: Theme; label: string}[] = [
  {value: 'light', label: 'Light'},
  {value: 'dark', label: 'Dark'},
];

export function ThemeToggle() {
  const {theme, setTheme} = useTheme();

  return (
    <div
      role="group"
      aria-label="Appearance"
      className="inline-flex rounded-md border border-border bg-surface p-0.5"
    >
      {options.map((option) => {
        const selected = theme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => setTheme(option.value)}
            className={
              selected
                ? 'min-h-9 min-w-[4.5rem] rounded-sm bg-primary px-3 text-sm font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
                : 'min-h-9 min-w-[4.5rem] rounded-sm px-3 text-sm font-medium text-text-muted hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
            }
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}