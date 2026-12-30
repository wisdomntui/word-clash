import type {ReactNode} from 'react';
import {OnlineMatchProvider} from '../context/OnlineMatchProvider.tsx';
import {OnlinePlayerProvider} from '../context/OnlinePlayerProvider.tsx';
import {PassAndPlaySetupProvider} from '../context/PassAndPlaySetupProvider.tsx';
import {PassAndPlayProvider} from '../context/PassAndPlayProvider.tsx';

export function RootProviders({children}: {children: ReactNode}) {
  return (
    <OnlinePlayerProvider>
      <OnlineMatchProvider>
        <PassAndPlaySetupProvider>
          <PassAndPlayProvider>{children}</PassAndPlayProvider>
        </PassAndPlaySetupProvider>
      </OnlineMatchProvider>
    </OnlinePlayerProvider>
  );
}