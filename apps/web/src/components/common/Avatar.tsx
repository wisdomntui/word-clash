import {classNames} from '../../utils/classNames.ts';

export type AvatarProps = {
  name: string;
  size?: 'sm' | 'md';
  className?: string;
  colorClassName?: string;
};

function initialsFromName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return '?';
  }
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const first = parts[0]?.[0] ?? '';
    const last = parts[parts.length - 1]?.[0] ?? '';
    return `${first}${last}`.toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

const sizeClasses = {
  sm: 'size-9 text-xs',
  md: 'size-11 text-sm',
} as const;

export function Avatar({
  name,
  size = 'md',
  className,
  colorClassName = 'bg-surface-muted text-text',
}: AvatarProps) {
  const initials = initialsFromName(name);

  return (
    <span
      aria-hidden
      className={classNames(
        'inline-flex shrink-0 items-center justify-center rounded-full',
        'font-semibold',
        colorClassName,
        sizeClasses[size],
        className,
      )}
    >
      {initials}
    </span>
  );
}