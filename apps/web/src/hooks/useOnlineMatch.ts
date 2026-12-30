import {useContext} from 'react';
import {OnlineMatchContext} from '../context/OnlineMatchContext.ts';

export function useOnlineMatch() {
  const context = useContext(OnlineMatchContext);
  if (!context) {
    throw new Error('useOnlineMatch must be used within OnlineMatchProvider');
  }
  return context;
}