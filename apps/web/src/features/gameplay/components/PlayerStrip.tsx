import {Avatar} from '../../../components/common/Avatar.tsx';
import {classNames} from '../../../utils/classNames.ts';
import type {Player} from '../../../services/game-engine.ts';
import {playerAvatarTone} from '../../../utils/player-tones.ts';

export type PlayerStripProps = {
  players: Player[];
  activePlayerId: string | null;
  eliminatedPlayerIds: ReadonlySet<string>;
};

export function PlayerStrip({
  players,
  activePlayerId,
  eliminatedPlayerIds,
}: PlayerStripProps) {
  return (
    <ul className="flex items-start justify-between gap-2">
      {players.map((player, index) => {
        const eliminated = eliminatedPlayerIds.has(player.id);
        const active = player.id === activePlayerId && !eliminated;
        const status = eliminated ? 'Out' : active ? 'Turn' : 'Waiting';

        return (
          <li
            key={player.id}
            className="flex min-w-0 flex-1 flex-col items-center gap-1"
          >
            <span
              className={classNames(
                'rounded-full p-0.5',
                active && 'ring-2 ring-accent',
                eliminated && 'opacity-45',
              )}
            >
              <Avatar
                name={player.name}
                size="sm"
                colorClassName={playerAvatarTone(index)}
              />
            </span>
            <span
              className={classNames(
                'w-full truncate text-center text-xs font-semibold',
                eliminated ? 'text-text-muted line-through' : 'text-text',
              )}
            >
              {player.name}
            </span>
            <span className="text-[0.65rem] font-medium text-text-muted">
              {status}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
