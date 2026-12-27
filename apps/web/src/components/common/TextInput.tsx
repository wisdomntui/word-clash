import type {InputHTMLAttributes} from 'react';
import {classNames} from '../../utils/classNames.ts';

export type TextInputProps = {
  invalid?: boolean;
} & InputHTMLAttributes<HTMLInputElement>;

export function TextInput({
  invalid = false,
  className,
  disabled,
  ...rest
}: TextInputProps) {
  return (
    <input
      disabled={disabled}
      aria-invalid={invalid || undefined}
      className={classNames(
        'min-h-11 w-full rounded-md border bg-surface px-3 text-base text-text',
        'placeholder:text-text-muted',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        'disabled:cursor-not-allowed disabled:opacity-50',
        invalid ? 'border-danger' : 'border-border',
        className,
      )}
      {...rest}
    />
  );
}