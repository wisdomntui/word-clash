import {classNames} from '../../../utils/classNames.ts';

export function WordClashLogo({className}: {className?: string}) {
  return (
    <div
      className={classNames(
        'flex flex-col items-center gap-1',
        className,
      )}
      aria-label="Word Clash"
    >
      <svg
        width="44"
        height="26"
        viewBox="0 0 44 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
        className="mb-1 rotate-6"
      >
        <path
          d="M6 20h32l2-12-7 6-3.5-8-3.5 8-3.5-6-3.5 6 2 12Z"
          fill="#FBBF24"
          stroke="#F59E0B"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex flex-col items-center leading-none">
        <span className="skew-x-[-3deg] text-[2.65rem] font-black italic tracking-tight text-text dark:text-white">
          WORD
        </span>
        <span
          className={classNames(
            'mt-0.5 inline-block -rotate-3 skew-x-[-2deg]',
            'rounded-2xl bg-primary px-5 py-1',
            'text-[2.35rem] font-black tracking-tight text-white',
          )}
        >
          CLASH
        </span>
      </div>
    </div>
  );
}