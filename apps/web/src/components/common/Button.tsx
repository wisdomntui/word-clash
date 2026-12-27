import type {ButtonHTMLAttributes, ReactNode} from 'react';
import {classNames} from '../../utils/classNames.ts';
import {buttonSurfaceClassName} from './buttonStyles.ts';

export type ButtonVariant = 'primary' | 'secondary' | 'submit' | 'danger';

export type ButtonProps = {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  loading?: boolean;
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({
  variant = 'primary',
  fullWidth = false,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const isDisabled = disabled === true || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={classNames(
        buttonSurfaceClassName({variant, fullWidth, className}),
        'disabled:pointer-events-none disabled:opacity-50',
      )}
      {...rest}
    >
      {loading ? (
        <>
          <span
            className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
            aria-hidden
          />
          <span>{children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}