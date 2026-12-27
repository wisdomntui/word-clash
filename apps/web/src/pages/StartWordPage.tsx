import {useState, type FormEvent} from 'react';
import {Navigate, useNavigate} from 'react-router-dom';
import {Button} from '../components/common/Button.tsx';
import {Field} from '../components/common/Field.tsx';
import {TextInput} from '../components/common/TextInput.tsx';
import {SetupScreenHeader} from '../features/game-setup/components/SetupScreenHeader.tsx';
import {AppLayout} from '../components/layout/AppLayout.tsx';
import {SessionPhase} from '../services/game-engine.ts';
import {validatePlayerSetup} from '../features/player-setup/setup-validation.ts';
import {usePassAndPlay} from '../features/gameplay/usePassAndPlay.ts';
import {usePassAndPlaySetup} from '../features/game-setup/usePassAndPlaySetup.ts';

export function StartWordPage() {
  const navigate = useNavigate();
  const {setup, setupConfirmed} = usePassAndPlaySetup();
  const {
    dictionaryStatus,
    dictionaryError,
    session,
    lastCompletedRound,
    briefingSeen,
    startRoundWithWord,
  } = usePassAndPlay();
  const [startingWord, setStartingWord] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const validation = validatePlayerSetup(setup.players);
  const firstPlayerName = setup.players[0]?.name.trim() || 'Player 1';

  if (!setupConfirmed || !validation.valid) {
    return <Navigate to="/players" replace />;
  }

  if (session?.phase === SessionPhase.RoundActive) {
    return <Navigate to="/play" replace />;
  }

  if (session?.phase === SessionPhase.MatchComplete) {
    return <Navigate to="/round-result" replace />;
  }

  const suddenDeath = session?.match.suddenDeath === true;
  const backTo = lastCompletedRound ? '/round-result' : '/players';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (starting) {
      return;
    }

    setStarting(true);
    const result = startRoundWithWord(startingWord);
    if (!result.ok) {
      setStarting(false);
      setError(result.message);
      return;
    }

    const match = session?.match;
    const firstRoundOfMatch =
      match == null || (match.roundsPlayed === 0 && !match.suddenDeath);
    const showBriefing = !briefingSeen && firstRoundOfMatch;
    navigate(showBriefing ? '/instructions' : '/play');
  }

  return (
    <AppLayout className="pt-1">
      <SetupScreenHeader
        title={suddenDeath ? 'Sudden Death' : 'Starting Word'}
        subtitle={
          suddenDeath
            ? 'Enter a starting word. The winner of this round wins the match.'
            : 'Enter the first word for this round.'
        }
        backTo={backTo}
      />

      {dictionaryStatus === 'error' ? (
        <p role="alert" className="text-sm text-danger">
          {dictionaryError}
        </p>
      ) : (
        <form className="flex flex-1 flex-col" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-4">
            <p className="text-sm text-text-muted">
              {firstPlayerName} goes first. After this word, each player
              changes exactly one letter. Words must stay in the dictionary
              and cannot be reused.
            </p>
            <Field
              label="Starting word"
              htmlFor="starting-word"
              error={error ?? undefined}
            >
              <TextInput
                id="starting-word"
                name="starting-word"
                value={startingWord}
                onChange={(event) => {
                  setStartingWord(event.target.value);
                  if (error) {
                    setError(null);
                  }
                }}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                invalid={Boolean(error)}
                aria-describedby={error ? 'starting-word-error' : undefined}
                placeholder="e.g. cat"
              />
            </Field>
          </div>

          <div className="mt-auto pt-8">
            <Button
              type="submit"
              fullWidth
              loading={starting}
              disabled={starting}
              className="min-h-12 rounded-lg text-base font-bold"
            >
              Start Round
            </Button>
          </div>
        </form>
      )}
    </AppLayout>
  );
}
