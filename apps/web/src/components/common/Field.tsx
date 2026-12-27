import type {ReactNode} from 'react';
import {classNames} from '../../utils/classNames.ts';

export type FieldProps = {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
  className?: string;
};

export function Field({
  label,
  htmlFor,
  error,
  children,
  className,
}: FieldProps) {
  const errorId = error ? `${htmlFor}-error` : undefined;

  return (
    <div className={classNames('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={htmlFor}
        className="text-sm font-semibold text-text"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-sm text-danger"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}