import type {ReactNode} from 'react';
import {PassAndPlaySetupProvider} from '../context/PassAndPlaySetupProvider.tsx';
import {PassAndPlayProvider} from '../context/PassAndPlayProvider.tsx';

export function RootProviders({children}: {children: ReactNode}) {
  return (
    <PassAndPlaySetupProvider>
      <PassAndPlayProvider>{children}</PassAndPlayProvider>
    </PassAndPlaySetupProvider>
  );
}