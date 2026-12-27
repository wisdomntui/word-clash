import {useState} from 'react';
import {Navigate, useNavigate} from 'react-router-dom';
import {Button} from '../components/common/Button.tsx';
import {LeaveMatchDialog} from '../features/gameplay/components/LeaveMatchDialog.tsx';
import {ChevronLeftIcon} from '../features/game-setup/components/SetupIcons.tsx';
import {AppLayout} from '../components/layout/AppLayout.tsx';
import {classNames} from '../utils/classNames.ts';
import {SessionPhase} from '../services/game-engine.ts';
import {needsFirstRoundBriefing} from '../features/gameplay/briefing.ts';
import {usePassAndPlay} from '../features/gameplay/usePassAndPlay.ts';
import {usePassAndPlaySetup} from '../features/game-setup/usePassAndPlaySetup.ts';

const rules = [
  'Change exactly one letter. Keep the same length, use a real word, and do not repeat a word in the round.',
  'Run out of time and you are out, if a legal move was available. If none exists, the round is a stalemate.',
  'The winner scores 3 points. The last player eliminated scores 1. A stalemate scores 0.',
  'The highest score after the scheduled rounds wins. A tie is decided in sudden death.',
];

export function InstructionsPage() {
  const navigate = useNavigate();
  const {setupConfirmed} = usePassAndPlaySetup();
  const {session, briefingSeen, acknowledgeBriefing, abandonMatch} =
    usePassAndPlay();
  const [leaveOpen, setLeaveOpen] = useState(false);

  if (!setupConfirmed) {
    return <Navigate to="/players" replace />;
  }

  if (!session) {
    return <Navigate to="/" replace />;
  }

  if (session.phase === SessionPhase.RoundActive) {
    if (!needsFirstRoundBriefing(session.match, briefingSeen)) {
      return <Navigate to="/play" replace />;
    }
  } else if (session.phase === SessionPhase.MatchComplete) {
    return <Navigate to="/match-result" replace />;
  } else {
    return <Navigate to="/start-word" replace />;
  }

  function startPlaying() {
    acknowledgeBriefing();
    navigate('/play', {replace: true});
  }

  function confirmLeave() {
    navigate('/', {replace: true});
    abandonMatch();
  }

  return (
    <AppLayout className="pt-1">
      <header className="flex flex-col gap-5 pb-5">
        <button
          type="button"
          onClick={() => setLeaveOpen(true)}
          aria-label="Leave match"
          className={classNames(
            'inline-flex size-11 items-center justify-center rounded-md text-text',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          )}
        >
          <ChevronLeftIcon />
        </button>
        <div className="flex flex-col gap-1">
          <h1 className="text-[1.75rem] font-bold tracking-tight text-text">
            How to Play
          </h1>
          <p className="text-sm text-text-muted">
            A quick look before you play.
          </p>
        </div>
      </header>

      <ol className="flex flex-col gap-3">
        {rules.map((rule, index) => (
          <li
            key={rule}
            className="flex gap-3 rounded-lg bg-surface px-4 py-3.5 shadow-sm"
          >
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-bold text-text">
              {index + 1}
            </span>
            <p className="text-sm leading-relaxed text-text">{rule}</p>
          </li>
        ))}
      </ol>

      <div className="mt-auto pt-8">
        <Button
          fullWidth
          className="min-h-12 rounded-lg text-base font-bold"
          onClick={startPlaying}
        >
          Start playing
        </Button>
      </div>

      <LeaveMatchDialog
        open={leaveOpen}
        onStay={() => setLeaveOpen(false)}
        onLeave={confirmLeave}
      />
    </AppLayout>
  );
}
