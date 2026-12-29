import {useContext} from 'react';
import {PassAndPlayContext} from '../context/PassAndPlayContext.ts';

export function usePassAndPlay() {
  const context = useContext(PassAndPlayContext);
  if (!context) {
    throw new Error('usePassAndPlay must be used within PassAndPlayProvider');
  }
  return context;
}