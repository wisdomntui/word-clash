import {useState, type FormEvent} from 'react';
import {useNavigate} from 'react-router-dom';
import {Button} from '../components/common/Button.tsx';
import {Field} from '../components/common/Field.tsx';
import {TextInput} from '../components/common/TextInput.tsx';
import {SetupScreenHeader} from '../features/game-setup/components/SetupScreenHeader.tsx';
import {OnlineMatchPhaseGate} from '../features/online/components/OnlineMatchPhaseGate.tsx';
import {OnlineSessionGate} from '../features/online/components/OnlineSessionGate.tsx';
import {useOnlineMatch} from '../hooks/useOnlineMatch.ts';
import {AppLayout} from '../components/layout/AppLayout.tsx';

function onlineStartWordBackTo(
  lastCompletedRound: unknown,
  roomCode: string | null,
): string {
  if (lastCompletedRound) {
    return '/online/round-result';
  }
  if (roomCode) {
    return `/online/lobby/${encodeURIComponent(roomCode)}`;
  }
  return '/online';
}

function OnlineStartWordScreen() {
  const navigate = useNavigate();
  const {
    session,
    room,
    roomCode,
    isHost,
    lastCompletedRound,
    pollError,
    startRoundWithWord,
  } = useOnlineMatch();
  const [startingWord, setStartingWord] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  if (!session) {
    return null;
  }

  const suddenDeath = session.match.suddenDeath === true;
  const backTo = onlineStartWordBackTo(lastCompletedRound, roomCode);
  const firstPlayerName =
    session.match.players[0]?.name.trim() || 'Player 1';
  const hostName =
    room?.members.find((member) => member.isHost)?.displayName ?? 'Host';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (starting) {
      return;
    }

    setStarting(true);
    const result = await startRoundWithWord(startingWord);
    if (!result.ok) {
      setStarting(false);
      setError(result.message);
      return;
    }

    navigate('/online/play', {replace: true});
  }

  if (!isHost) {
    return (
      <AppLayout className="pt-1">
        <SetupScreenHeader
          title={suddenDeath ? 'Sudden Death' : 'Starting Word'}
          subtitle={
            suddenDeath
              ? 'The host will enter the starting word for this decisive round.'
              : 'The host will enter the first word for this round.'
          }
          backTo={backTo}
        />

        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-2 py-10 text-center">
          <p className="text-sm text-text-muted" role="status">
            Waiting for {hostName} to enter the starting word…
          </p>
          <p className="max-w-sm text-xs text-text-muted">
            {firstPlayerName} goes first. You will join the round when the host
            starts it.
          </p>
          {pollError ? (
            <p className="text-xs text-warning" role="status">
              {pollError}
            </p>
          ) : null}
        </div>
      </AppLayout>
    );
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

      <form className="flex flex-1 flex-col" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4">
          <p className="text-sm text-text-muted">
            {firstPlayerName} goes first. After this word, each player changes
            exactly one letter. Words must stay in the dictionary and cannot be
            reused.
          </p>
          <Field
            label="Starting word"
            htmlFor="online-starting-word"
            error={error ?? undefined}
          >
            <TextInput
              id="online-starting-word"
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
              aria-describedby={error ? 'online-starting-word-error' : undefined}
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
    </AppLayout>
  );
}

export function OnlineStartWordPage() {
  return (
    <OnlineSessionGate>
      <OnlineMatchPhaseGate expectedPath="/online/start-word">
        <OnlineStartWordScreen />
      </OnlineMatchPhaseGate>
    </OnlineSessionGate>
  );
}