import {useState, type ReactNode} from 'react';
import {PassAndPlaySetupContext} from './PassAndPlaySetupContext.ts';
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  createDefaultSetup,
  type PassAndPlaySetup,
  type RoundsToPlay,
  type TurnSeconds,
} from '../features/game-setup/setup-types.ts';

function nextPlayerNumber(players: PassAndPlaySetup['players']): number {
  let max = 0;
  for (const player of players) {
    const match = /^player-(\d+)$/.exec(player.id);
    if (match) {
      max = Math.max(max, Number(match[1]));
    }
  }
  return max + 1;
}

export function PassAndPlaySetupProvider({children}: {children: ReactNode}) {
  const [setup, setSetup] = useState<PassAndPlaySetup>(createDefaultSetup);
  const [setupConfirmed, setSetupConfirmed] = useState(false);

  function updateSetup(
    updater: (current: PassAndPlaySetup) => PassAndPlaySetup,
  ) {
    setSetup(updater);
    setSetupConfirmed(false);
  }

  const value = {
    setup,
    setupConfirmed,
    setRoundsToPlay: (roundsToPlay: RoundsToPlay) => {
      updateSetup((current) => ({...current, roundsToPlay}));
    },
    setTurnSeconds: (turnSeconds: TurnSeconds) => {
      updateSetup((current) => ({...current, turnSeconds}));
    },
    setPlayerName: (playerId: string, name: string) => {
      updateSetup((current) => ({
        ...current,
        players: current.players.map((player) =>
          player.id === playerId ? {...player, name} : player,
        ),
      }));
    },
    addPlayer: () => {
      updateSetup((current) => {
        if (current.players.length >= MAX_PLAYERS) {
          return current;
        }
        const nextNumber = nextPlayerNumber(current.players);
        return {
          ...current,
          players: [
            ...current.players,
            {id: `player-${nextNumber}`, name: `Player ${nextNumber}`},
          ],
        };
      });
    },
    removePlayer: (playerId: string) => {
      updateSetup((current) => {
        if (current.players.length <= MIN_PLAYERS) {
          return current;
        }
        return {
          ...current,
          players: current.players.filter((player) => player.id !== playerId),
        };
      });
    },
    confirmSetup: () => {
      setSetupConfirmed(true);
    },
  };

  return (
    <PassAndPlaySetupContext.Provider value={value}>
      {children}
    </PassAndPlaySetupContext.Provider>
  );
}