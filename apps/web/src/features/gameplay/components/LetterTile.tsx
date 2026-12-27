import {classNames} from '../../../utils/classNames.ts';

export type LetterTileProps = {
  letter: string;
};

export function LetterTile({letter}: LetterTileProps) {
  return (
    <span
      className={classNames(
        'inline-flex size-14 items-center justify-center rounded-lg',
        'bg-surface text-3xl font-bold uppercase text-text shadow-sm',
        'dark:bg-surface-muted',
      )}
    >
      {letter}
    </span>
  );
}
