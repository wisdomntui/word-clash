import {useContext} from 'react';
import {OnlinePlayerContext} from '../context/OnlinePlayerContext.ts';

export function useOnlinePlayer() {
  const context = useContext(OnlinePlayerContext);
  if (!context) {
    throw new Error('useOnlinePlayer must be used within OnlinePlayerProvider');
  }
  return context;
}