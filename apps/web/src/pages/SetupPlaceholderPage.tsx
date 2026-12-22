import {Link} from 'react-router-dom';
import {buttonSurfaceClassName} from '../components/buttonStyles.ts';
import {AppLayout} from '../layout/AppLayout.tsx';

/** Placeholder until Phase 3.2 game setup is implemented. */
export function SetupPlaceholderPage() {
  return (
    <AppLayout title="Play a Game" showBack className="justify-center gap-4 pt-4">
      <p className="text-center text-sm text-text-muted">
        Game setup and player screens arrive in the next step. Use Settings to
        change appearance.
      </p>
      <Link
        to="/"
        className={buttonSurfaceClassName({variant: 'secondary', fullWidth: true})}
      >
        Back to Home
      </Link>
    </AppLayout>
  );
}