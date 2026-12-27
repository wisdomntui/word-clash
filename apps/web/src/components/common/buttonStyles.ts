import {classNames} from '../../utils/classNames.ts';
import type {ButtonVariant} from './Button.tsx';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-white hover:bg-primary-hover active:bg-primary-hover',
  secondary:
    'border border-border bg-surface text-text hover:bg-surface-muted active:bg-surface-muted',
  submit:
    'bg-accent text-text hover:brightness-95 active:brightness-90',
  danger:
    'bg-danger text-white hover:brightness-95 active:brightness-90',
};

const baseButtonClasses =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition-[background-color,filter] motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export function buttonSurfaceClassName({
  variant = 'primary',
  fullWidth = false,
  className,
}: {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  className?: string;
}): string {
  return classNames(
    baseButtonClasses,
    variantClasses[variant],
    fullWidth && 'w-full',
    className,
  );
}