import {createContext} from 'react';
import type {
  PassAndPlaySetup,
  RoundsToPlay,
  TurnSeconds,
} from '../features/game-setup/setup-types.ts';

export type PassAndPlaySetupContextValue = {
  setup: PassAndPlaySetup;
  setupConfirmed: boolean;
  setRoundsToPlay: (roundsToPlay: RoundsToPlay) => void;
  setTurnSeconds: (turnSeconds: TurnSeconds) => void;
  setPlayerName: (playerId: string, name: string) => void;
  addPlayer: () => void;
  removePlayer: (playerId: string) => void;
  confirmSetup: () => void;
};

export const PassAndPlaySetupContext =
  createContext<PassAndPlaySetupContextValue | null>(null);