import type {HTMLAttributes, ReactNode} from 'react';
import {classNames} from '../../utils/classNames.ts';

export type CardProps = {
  children: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

export function Card({children, className, ...rest}: CardProps) {
  return (
    <div
      className={classNames(
        'rounded-lg border border-border bg-surface p-4',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}