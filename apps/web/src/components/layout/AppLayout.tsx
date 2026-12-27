import type {ReactNode} from 'react';
import {Link} from 'react-router-dom';
import {classNames} from '../../utils/classNames.ts';

export type AppLayoutProps = {
  children: ReactNode;
  title?: string;
  showBack?: boolean;
  backTo?: string;
  /** Runs instead of navigating to `backTo`. Use when leaving must clear session state. */
  onBack?: () => void;
  className?: string;
  /** Overrides page background on the outer shell (e.g. Home reference uses pure white). */
  shellClassName?: string;
};

export function AppLayout({
  children,
  title,
  showBack = false,
  backTo = '/',
  onBack,
  className,
  shellClassName,
}: AppLayoutProps) {
  return (
    <div
      className={classNames(
        'flex min-h-dvh flex-col bg-background text-text',
        shellClassName,
      )}
    >
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
        {(showBack || title) && (
          <header className="flex items-center gap-3 py-3">
            {showBack ? (
              onBack ? (
                <button
                  type="button"
                  onClick={onBack}
                  className={classNames(
                    'w-12 text-left text-sm font-medium text-primary',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                  )}
                >
                  Back
                </button>
              ) : (
                <Link
                  to={backTo}
                  className={classNames(
                    'w-12 text-sm font-medium text-primary',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                  )}
                >
                  Back
                </Link>
              )
            ) : (
              <span className="w-12" aria-hidden />
            )}
            {title ? (
              <h1 className="flex-1 text-center text-lg font-bold tracking-tight">
                {title}
              </h1>
            ) : (
              <span className="flex-1" />
            )}
            <span className="w-12" aria-hidden />
          </header>
        )}
        <main className={classNames('flex flex-1 flex-col', className)}>
          {children}
        </main>
      </div>
    </div>
  );
}