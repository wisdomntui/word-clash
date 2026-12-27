import {classNames} from '../../../utils/classNames.ts';

type BlobProps = {
  className: string;
};

function Blob({className}: BlobProps) {
  return (
    <div
      className={classNames(
        'absolute opacity-[0.55] blur-3xl dark:opacity-75',
        'rounded-[55%_45%_60%_40%_/_50%_55%_45%_50%]',
        className,
      )}
      aria-hidden
    />
  );
}

export function HomeDecorativeBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Light: lavender + lime; Dark: deep purple + forest green */}
      <Blob className="left-[-18%] top-[8%] size-[55%] bg-[#c7b8f5] dark:bg-[#3d2d8f]" />
      <Blob className="right-[-20%] top-[22%] size-[48%] bg-[#b8e86a] dark:bg-[#1f4d32]" />
      <Blob className="bottom-[-10%] left-[-12%] size-[50%] bg-[#dce8b0] dark:bg-[#2a1f5c]" />
      <Blob className="right-[-15%] bottom-[18%] size-[42%] bg-[#e0d4fc] dark:bg-[#163828]" />
      <Blob className="left-[20%] top-[45%] size-[35%] bg-[#d4f0a8]/80 dark:bg-[#4a3880]/60" />
    </div>
  );
}