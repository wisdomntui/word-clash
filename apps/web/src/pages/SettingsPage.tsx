import {useLocation} from 'react-router-dom';
import {SettingsRow} from '../components/common/SettingsRow.tsx';
import {AppLayout} from '../components/layout/AppLayout.tsx';
import {ThemeToggle} from '../components/common/ThemeToggle.tsx';

type SettingsLocationState = {
  from?: string;
};

export function SettingsPage() {
  const location = useLocation();
  const from = (location.state as SettingsLocationState | null)?.from;
  const backTo = from === '/play' ? '/play' : '/';

  return (
    <AppLayout title="Settings" showBack backTo={backTo} className="pt-2">
      <div className="flex flex-col">
        <SettingsRow
          label="Sound"
          trailing={<span className="text-sm text-text-muted">On</span>}
        />
        <SettingsRow label="Appearance" trailing={<ThemeToggle />} />
        <SettingsRow
          label="About"
          trailing={
            <span className="text-sm text-text-muted">Word Clash</span>
          }
        />
      </div>
    </AppLayout>
  );
}
