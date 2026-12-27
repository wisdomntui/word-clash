import {classNames} from '../../utils/classNames.ts';

export type CelebrationHeaderProps = {
  variant: 'trophy' | 'crown';
  title: string;
  subtitle?: string;
  titleClassName?: string;
};

const confetti = [
  {className: 'left-[12%] top-[18%] size-2.5 rotate-12 bg-danger', shape: 'blob'},
  {className: 'left-[22%] top-[8%] size-2 bg-primary', shape: 'diamond'},
  {className: 'left-[34%] top-[22%] size-2 bg-warning', shape: 'blob'},
  {className: 'left-[8%] top-[42%] size-2 -rotate-12 bg-accent', shape: 'diamond'},
  {className: 'right-[14%] top-[12%] size-2.5 rotate-45 bg-primary', shape: 'blob'},
  {className: 'right-[24%] top-[28%] size-2 bg-success', shape: 'diamond'},
  {className: 'right-[10%] top-[40%] size-2 bg-danger', shape: 'blob'},
  {className: 'right-[32%] top-[6%] size-2 rotate-12 bg-accent', shape: 'diamond'},
  {className: 'left-[46%] top-[4%] size-1.5 bg-warning', shape: 'blob'},
  {className: 'right-[44%] top-[36%] size-1.5 bg-primary', shape: 'diamond'},
] as const;

function TrophyMark() {
  return (
    <svg viewBox="0 0 96 96" className="size-24 text-warning" aria-hidden>
      <path
        d="M30 18h36v16c0 12-8 22-18 24-10-2-18-12-18-24V18Z"
        fill="currentColor"
      />
      <path
        d="M30 24H20c0 10 6 16 14 18M66 24h10c0 10-6 16-14 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M44 58h8v10h-8z" fill="currentColor" />
      <path d="M32 78h32l-4-10H36l-4 10Z" fill="currentColor" />
      <path
        d="M48 30.5 50.2 35l5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7L48 30.5Z"
        fill="var(--surface)"
      />
    </svg>
  );
}

function CrownMark() {
  return (
    <svg viewBox="0 0 96 72" className="h-16 w-24 text-warning" aria-hidden>
      <path
        d="M14 54 22 22l16 16L48 14l10 24 16-16 8 32H14Z"
        fill="currentColor"
      />
      <path d="M16 56h64v8H16z" fill="currentColor" />
    </svg>
  );
}

export function CelebrationHeader({
  variant,
  title,
  subtitle,
  titleClassName,
}: CelebrationHeaderProps) {
  return (
    <div className="relative flex flex-col items-center pt-2">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-36" aria-hidden>
        {confetti.map((piece) => (
          <span
            key={piece.className}
            className={classNames(
              'absolute',
              piece.shape === 'diamond' ? 'rotate-45 rounded-[2px]' : 'rounded-full',
              piece.className,
            )}
          />
        ))}
      </div>
      <div className="relative z-10 flex flex-col items-center">
        {variant === 'trophy' ? <TrophyMark /> : <CrownMark />}
        <h1
          className={classNames(
            'mt-3 text-center text-[1.75rem] font-extrabold tracking-tight text-text',
            titleClassName,
          )}
        >
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 text-center text-base font-semibold text-text">
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}
