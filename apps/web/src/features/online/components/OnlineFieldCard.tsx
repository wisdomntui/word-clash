import type {ReactNode} from 'react';
import {classNames} from '../../../utils/classNames.ts';

export type OnlineFieldCardProps = {
  icon: ReactNode;
  label: string;
  children: ReactNode;
  className?: string;
};

const cardClassName =
  'flex items-start gap-3 rounded-lg bg-surface px-4 py-3.5 shadow-sm';

export function OnlineFieldCard({
  icon,
  label,
  children,
  className,
}: OnlineFieldCardProps) {
  return (
    <div className={classNames(cardClassName, className)}>
      <div className="mt-0.5" aria-hidden>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-text-muted">{label}</p>
        {children}
      </div>
    </div>
  );
}