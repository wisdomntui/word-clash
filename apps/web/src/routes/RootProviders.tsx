import type {ReactNode} from 'react';
import {OnlinePlayerProvider} from '../context/OnlinePlayerProvider.tsx';
import {PassAndPlaySetupProvider} from '../context/PassAndPlaySetupProvider.tsx';
import {PassAndPlayProvider} from '../context/PassAndPlayProvider.tsx';

export function RootProviders({children}: {children: ReactNode}) {
  return (
    <OnlinePlayerProvider>
      <PassAndPlaySetupProvider>
        <PassAndPlayProvider>{children}</PassAndPlayProvider>
      </PassAndPlaySetupProvider>
    </OnlinePlayerProvider>
  );
}