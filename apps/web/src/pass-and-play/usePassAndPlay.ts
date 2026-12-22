import {useContext} from 'react';
import {PassAndPlayContext} from './PassAndPlayContext.ts';

export function usePassAndPlay() {
  const context = useContext(PassAndPlayContext);
  if (!context) {
    throw new Error('usePassAndPlay must be used within PassAndPlayProvider');
  }
  return context;
}
