import type {ReactNode} from 'react';
import {classNames} from '../lib/classNames.ts';

export type SettingsRowProps = {
  label: string;
  trailing: ReactNode;
  onPress?: () => void;
  className?: string;
};

export function SettingsRow({
  label,
  trailing,
  onPress,
  className,
}: SettingsRowProps) {
  const content = (
    <>
      <span className="text-sm font-medium text-text">{label}</span>
      <span className="shrink-0 text-sm text-text-muted">{trailing}</span>
    </>
  );

  if (onPress) {
    return (
      <button
        type="button"
        onClick={onPress}
        className={classNames(
          'flex w-full min-h-11 items-center justify-between gap-3',
          'border-b border-border px-1 py-3 text-left',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          className,
        )}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={classNames(
        'flex min-h-11 items-center justify-between gap-3 border-b border-border px-1 py-3',
        className,
      )}
    >
      {content}
    </div>
  );
}