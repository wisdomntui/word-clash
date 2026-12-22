import {Avatar} from '../Avatar.tsx';
import {classNames} from '../../lib/classNames.ts';
import {playerAvatarTone} from '../../pass-and-play/player-tones.ts';
import type {StandingRow} from '../../pass-and-play/standings.ts';

export type ScoreboardProps = {
  rows: StandingRow[];
  playerIndexById: Record<string, number>;
  formatPoints: (points: number) => string;
  trailingForRow?: (row: StandingRow) => string;
  emphasizeLeader?: boolean;
  highlightLeader?: boolean;
};

function pointsClassName(row: StandingRow, emphasizeLeader: boolean): string {
  if (!emphasizeLeader) {
    return row.rank === 1 ? 'text-success' : 'text-text';
  }
  if (row.rank === 1 && row.points > 0) {
    return 'text-success';
  }
  if (row.rank === 2 && row.points > 0) {
    return 'text-primary';
  }
  return 'text-text-muted';
}

export function Scoreboard({
  rows,
  playerIndexById,
  formatPoints,
  trailingForRow,
  emphasizeLeader = false,
  highlightLeader = true,
}: ScoreboardProps) {
  return (
    <ol className="flex flex-col gap-2.5">
      {rows.map((row) => {
        const playerIndex = playerIndexById[row.player.id] ?? 0;
        const trailing = trailingForRow?.(row) ?? formatPoints(row.points);

        return (
          <li
            key={row.player.id}
            className="flex min-h-14 items-center gap-3 rounded-lg bg-surface px-3 py-2 shadow-sm"
          >
            <span
              className={classNames(
                'inline-flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                highlightLeader && row.rank === 1
                  ? 'bg-warning text-white dark:text-background'
                  : 'bg-surface-muted text-text',
              )}
            >
              {row.rank}
            </span>
            <Avatar
              name={row.player.name}
              size="sm"
              colorClassName={playerAvatarTone(playerIndex)}
            />
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-text">
              {row.player.name}
            </span>
            <span
              className={classNames(
                'shrink-0 text-sm font-bold',
                pointsClassName(row, emphasizeLeader),
              )}
            >
              {trailing}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
