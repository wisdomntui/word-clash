import type {ReactNode} from 'react';
import {PassAndPlaySetupProvider} from '../features/game-setup/PassAndPlaySetupProvider.tsx';
import {PassAndPlayProvider} from '../features/gameplay/PassAndPlayProvider.tsx';

export function RootProviders({children}: {children: ReactNode}) {
  return (
    <PassAndPlaySetupProvider>
      <PassAndPlayProvider>{children}</PassAndPlayProvider>
    </PassAndPlaySetupProvider>
  );
}