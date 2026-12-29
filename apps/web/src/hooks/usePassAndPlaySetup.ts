import {useContext} from 'react';
import {PassAndPlaySetupContext} from '../context/PassAndPlaySetupContext.ts';

export function usePassAndPlaySetup() {
  const context = useContext(PassAndPlaySetupContext);
  if (!context) {
    throw new Error(
      'usePassAndPlaySetup must be used within PassAndPlaySetupProvider',
    );
  }
  return context;
}