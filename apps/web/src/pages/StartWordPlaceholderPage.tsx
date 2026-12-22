import {Link, Navigate} from 'react-router-dom';
import {buttonSurfaceClassName} from '../components/buttonStyles.ts';
import {AppLayout} from '../layout/AppLayout.tsx';
import {validatePlayerSetup} from '../pass-and-play/setup-validation.ts';
import {usePassAndPlaySetup} from '../pass-and-play/usePassAndPlaySetup.ts';

/** Placeholder until Phase 3.3 starting-word entry is implemented. */
export function StartWordPlaceholderPage() {
  const {setup, setupConfirmed} = usePassAndPlaySetup();
  const validation = validatePlayerSetup(setup.players);

  if (!setupConfirmed || !validation.valid) {
    return <Navigate to="/players" replace />;
  }

  return (
    <AppLayout
      title="Starting Word"
      showBack
      backTo="/players"
      className="gap-4 pt-4"
    >
      <p className="text-sm text-text-muted">
        {setup.players.length} players · {setup.roundsToPlay} rounds ·{' '}
        {setup.turnSeconds}s turns
      </p>
      <p className="text-sm text-text-muted">
        Starting-word entry arrives in the next step. The host will type the
        first word before the round begins.
      </p>
      <ul className="flex flex-col gap-1 text-sm text-text">
        {setup.players.map((player) => (
          <li key={player.id}>{player.name.trim()}</li>
        ))}
      </ul>
      <Link
        to="/players"
        className={buttonSurfaceClassName({
          variant: 'secondary',
          fullWidth: true,
        })}
      >
        Back to Players
      </Link>
    </AppLayout>
  );
}
