import {useEffect, useId, useRef, type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {CloseIcon} from '../../features/game-setup/components/SetupIcons.tsx';
import {classNames} from '../../utils/classNames.ts';

export type ModalVariant = 'default' | 'confirmation';

export type ModalProps = {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  variant?: ModalVariant;
  icon?: ReactNode;
  showCloseButton?: boolean;
};

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function focusableElements(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter(
    (element) => !element.hasAttribute('disabled') && element.tabIndex !== -1,
  );
}

export function Modal({
  open,
  title,
  children,
  onClose,
  variant = 'default',
  icon,
  showCloseButton = false,
}: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const isConfirmation = variant === 'confirmation';

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) {
      return;
    }

    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const dialog = dialogRef.current;
    const focusable = dialog ? focusableElements(dialog) : [];
    const initial =
      focusable.find((element) => element.hasAttribute('data-modal-initial-focus')) ??
      focusable[0];
    (initial ?? dialog)?.focus();

    const root = document.getElementById('root');
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (root) {
      root.inert = true;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return;
      }

      const trapped = focusableElements(dialogRef.current);
      if (trapped.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const first = trapped[0];
      const last = trapped[trapped.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
        return;
      }

      if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (root) {
        root.inert = false;
      }
      previouslyFocusedRef.current?.focus();
    };
  }, [open]);

  if (!open) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-overlay"
        aria-hidden
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={classNames(
          'relative z-10 w-full max-w-md border border-border bg-surface',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          isConfirmation
            ? 'rounded-2xl p-6 text-center shadow-lg'
            : 'rounded-lg p-5 shadow-sm',
        )}
      >
        {isConfirmation && icon ? (
          <div
            className="mx-auto mb-4 inline-flex size-14 items-center justify-center rounded-2xl bg-surface-muted text-primary"
            aria-hidden
          >
            {icon}
          </div>
        ) : null}
        <h2
          id={titleId}
          className={classNames(
            'text-lg font-bold tracking-tight text-text',
            isConfirmation && 'px-6',
          )}
        >
          {title}
        </h2>
        <div className="mt-2">{children}</div>
        {showCloseButton ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={classNames(
              'absolute top-4 right-4 inline-flex size-11 items-center justify-center rounded-md text-text',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
            )}
          >
            <CloseIcon />
          </button>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}