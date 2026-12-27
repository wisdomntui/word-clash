import type {ReactNode} from 'react';
import {classNames} from '../../utils/classNames.ts';

export type ListRowProps = {
  leading?: ReactNode;
  title: ReactNode;
  trailing?: ReactNode;
  className?: string;
};

export function ListRow({leading, title, trailing, className}: ListRowProps) {
  return (
    <div
      className={classNames(
        'flex min-h-11 items-center gap-3 rounded-md border border-border bg-surface px-3 py-2',
        className,
      )}
    >
      {leading ? <div className="shrink-0">{leading}</div> : null}
      <div className="min-w-0 flex-1 truncate text-sm font-medium text-text">
        {title}
      </div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </div>
  );
}