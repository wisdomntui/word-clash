import {Link} from 'react-router-dom';
import {HomeDecorativeBackground} from '../features/home/components/HomeDecorativeBackground.tsx';
import {WordClashLogo} from '../features/home/components/WordClashLogo.tsx';
import {buttonSurfaceClassName} from '../components/common/buttonStyles.ts';
import {classNames} from '../utils/classNames.ts';
import {AppLayout} from '../components/layout/AppLayout.tsx';

const homePrimaryButtonClass = buttonSurfaceClassName({
  variant: 'primary',
  fullWidth: true,
  className: 'min-h-[3.25rem] rounded-full text-base font-bold',
});

const homeSecondaryButtonClass = classNames(
  buttonSurfaceClassName({
    variant: 'secondary',
    fullWidth: true,
    className: 'min-h-[3.25rem] rounded-full border text-base font-bold',
  }),
  'border-primary bg-surface !text-primary hover:bg-surface',
  'dark:border-white dark:bg-transparent dark:!text-white dark:hover:bg-white/10',
);

export function HomePage() {
  return (
    <AppLayout
      shellClassName="!bg-white dark:!bg-[#0b0e14]"
      className="relative overflow-hidden px-1"
    >
      <HomeDecorativeBackground />
      <div className="relative z-10 flex flex-1 flex-col items-center pt-[12%]">
        <WordClashLogo />
        <p className="mt-10 max-w-[17rem] text-center text-[1.05rem] font-medium leading-relaxed text-text dark:text-white">
          Change a letter.
          <br />
          Make a word.
          <br />
          Outlast your opponents.
        </p>
        <div className="mt-auto flex w-[88%] max-w-sm flex-col gap-3.5 pb-4 pt-16">
          <Link to="/online" className={homePrimaryButtonClass}>
            Play Online
          </Link>
          <Link to="/setup" className={homeSecondaryButtonClass}>
            Play with Friends
          </Link>
        </div>
        <button
          type="button"
          className={classNames(
            'mb-2 flex items-center gap-2 pb-2 text-sm font-semibold',
            'text-primary disabled:opacity-100 dark:text-white',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          )}
          disabled
          aria-label="How to Play (coming soon)"
          title="How to Play (coming soon)"
        >
          <span
            className={classNames(
              'flex size-5 items-center justify-center rounded-full border-[1.5px]',
              'border-current text-[0.65rem] font-bold leading-none',
            )}
            aria-hidden
          >
            i
          </span>
          How to Play
        </button>
      </div>
    </AppLayout>
  );
}