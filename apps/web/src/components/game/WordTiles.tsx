import {LetterTile} from './LetterTile.tsx';

export type WordTilesProps = {
  word: string;
};

export function WordTiles({word}: WordTilesProps) {
  const letters = [...word.toUpperCase()];

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-2"
      aria-label={`Current word ${word.toUpperCase()}`}
    >
      {letters.map((letter, index) => (
        <LetterTile key={`${letter}-${index}`} letter={letter} />
      ))}
    </div>
  );
}
