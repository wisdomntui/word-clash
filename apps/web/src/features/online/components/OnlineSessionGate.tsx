import type {ReactNode} from 'react';
import {Button} from '../../../components/common/Button.tsx';
import {AppLayout} from '../../../components/layout/AppLayout.tsx';
import {useOnlinePlayer} from '../../../hooks/useOnlinePlayer.ts';

export function OnlineSessionGate({children}: {children: ReactNode}) {
  const {status, restoreError, retrySessionRestore} = useOnlinePlayer();

  if (status === 'restoring') {
    return (
      <AppLayout className="items-center justify-center pt-8">
        <p className="text-sm text-text-muted" role="status">
          Restoring your session…
        </p>
      </AppLayout>
    );
  }

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      {restoreError ? (
        <div
          role="alert"
          className="border-b border-border bg-surface-muted px-4 py-3 text-sm text-text"
        >
          <p>{restoreError}</p>
          <Button
            variant="secondary"
            className="mt-2 min-h-9 px-3 text-xs"
            onClick={() => {
              void retrySessionRestore();
            }}
          >
            Retry restore
          </Button>
        </div>
      ) : null}
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}