import {SettingsRow} from '../components/SettingsRow.tsx';
import {AppLayout} from '../layout/AppLayout.tsx';
import {ThemeToggle} from '../theme/ThemeToggle.tsx';

export function SettingsPage() {
  return (
    <AppLayout title="Settings" showBack className="pt-2">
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