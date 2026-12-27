import {useEffect, useRef, useState} from 'react';
import {Avatar} from '../../../components/common/Avatar.tsx';
import {classNames} from '../../../utils/classNames.ts';
import {playerAvatarTone} from '../../../utils/player-tones.ts';
import {
  formatHistoryTime,
  type WordHistoryEntry,
} from '../word-history.ts';

export type WordHistoryProps = {
  entries: WordHistoryEntry[];
  playerIndexById: Record<string, number>;
  paused: boolean;
  nowMs: () => number;
};

export function WordHistory({
  entries,
  playerIndexById,
  paused,
  nowMs,
}: WordHistoryProps) {
  const [expanded, setExpanded] = useState(false);
  const [displayNowMs, setDisplayNowMs] = useState(() => nowMs());
  const nowMsRef = useRef(nowMs);
  const newestFirst = [...entries].reverse();
  const visible = expanded ? newestFirst : newestFirst.slice(0, 2);

  useEffect(() => {
    nowMsRef.current = nowMs;
  }, [nowMs]);

  useEffect(() => {
    setDisplayNowMs(nowMsRef.current());
    if (paused) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setDisplayNowMs(nowMsRef.current());
    }, 1_000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [paused]);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-text">Word history</h2>
        {entries.length >= 2 ? (
          <button
            type="button"
            onClick={() => setExpanded((current) => !current)}
            className={classNames(
              'min-h-11 text-sm font-medium text-text-muted',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
            )}
          >
            {expanded ? 'Show less' : 'View all'}
          </button>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-text-muted">No words yet.</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {visible.map((entry, index) => {
            const playerIndex =
              entry.playerId != null
                ? (playerIndexById[entry.playerId] ?? 0)
                : 0;
            const attribution = entry.playerName
              ? `by ${entry.playerName}`
              : 'starting word';

            return (
              <li
                key={`${entry.word}-${entry.playedAtMs}-${index}`}
                className="flex min-h-11 items-center gap-3"
              >
                {entry.playerName ? (
                  <Avatar
                    name={entry.playerName}
                    size="sm"
                    colorClassName={playerAvatarTone(playerIndex)}
                  />
                ) : (
                  <span
                    className="inline-flex size-9 items-center justify-center rounded-full bg-surface-muted text-xs font-semibold text-text-muted"
                    aria-hidden
                  >
                    Aa
                  </span>
                )}
                <p className="min-w-0 flex-1 truncate text-sm text-text">
                  <span className="font-bold uppercase">{entry.word}</span>{' '}
                  <span className="text-text-muted">{attribution}</span>
                </p>
                <span className="shrink-0 text-xs text-text-muted">
                  {formatHistoryTime(entry.playedAtMs, displayNowMs)}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
