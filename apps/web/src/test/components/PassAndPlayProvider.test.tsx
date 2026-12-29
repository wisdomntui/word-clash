import {renderHook, act} from '@testing-library/react';
import type {ReactNode} from 'react';
import {describe, expect, it, vi, beforeEach} from 'vitest';
import {SessionPhase} from '../../services/game-engine.ts';
import {createTestDictionary} from '../fixtures/dictionary-fixture.ts';
import {PassAndPlayProvider} from '../../context/PassAndPlayProvider.tsx';
import {PassAndPlaySetupProvider} from '../../context/PassAndPlaySetupProvider.tsx';
import {usePassAndPlay} from '../../hooks/usePassAndPlay.ts';
import {usePassAndPlaySetup} from '../../hooks/usePassAndPlaySetup.ts';

vi.mock('../../services/load-dictionary.ts', () => ({
  loadDictionary: () => createTestDictionary(),
}));

function usePassAndPlayHarness() {
  const setup = usePassAndPlaySetup();
  const match = usePassAndPlay();
  return {setup, match};
}

function providers({children}: {children: ReactNode}) {
  return (
    <PassAndPlaySetupProvider>
      <PassAndPlayProvider>{children}</PassAndPlayProvider>
    </PassAndPlaySetupProvider>
  );
}

describe('PassAndPlayProvider', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('requires confirmed setup before starting a round', () => {
    const {result} = renderHook(() => usePassAndPlayHarness(), {wrapper: providers});

    act(() => {
      result.current.match.beginMatch();
    });

    let startMessage: string | undefined;
    act(() => {
      const startOutcome = result.current.match.startRoundWithWord('cat');
      if (!startOutcome.ok) {
        startMessage = startOutcome.message;
      }
    });

    expect(startMessage).toBe('Confirm the player setup first.');
  });

  it('starts a round and plays a legal move against the test dictionary', () => {
    const {result} = renderHook(() => usePassAndPlayHarness(), {wrapper: providers});

    act(() => {
      result.current.setup.confirmSetup();
      result.current.match.beginMatch();
    });

    let startOutcome: ReturnType<typeof result.current.match.startRoundWithWord>;
    act(() => {
      startOutcome = result.current.match.startRoundWithWord('cat');
    });
    expect(startOutcome!).toEqual({ok: true});

    expect(result.current.match.session?.phase).toBe(SessionPhase.RoundActive);
    expect(result.current.match.session?.currentRound?.currentWord).toBe('cat');

    let moveOutcome: ReturnType<typeof result.current.match.submitMove>;
    act(() => {
      moveOutcome = result.current.match.submitMove('cot');
    });

    expect(moveOutcome!).toEqual({ok: true, roundCompleted: false});
    expect(result.current.match.session?.currentRound?.currentWord).toBe('cot');
    expect(result.current.match.wordHistory).toHaveLength(2);
  });

  it('expires the active turn, records the round, and routes to round result', () => {
    const {result} = renderHook(() => usePassAndPlayHarness(), {wrapper: providers});

    act(() => {
      result.current.setup.confirmSetup();
      result.current.match.beginMatch();
    });

    let startOutcome: ReturnType<typeof result.current.match.startRoundWithWord>;
    act(() => {
      startOutcome = result.current.match.startRoundWithWord('cat');
    });
    expect(startOutcome!).toEqual({ok: true});

    let expireOutcome: ReturnType<typeof result.current.match.expireTurn>;
    act(() => {
      expireOutcome = result.current.match.expireTurn();
    });

    expect(expireOutcome!).toEqual({
      ok: true,
      roundCompleted: true,
      nextPath: '/round-result',
    });
    expect(result.current.match.session?.phase).toBe(SessionPhase.AwaitingRound);
    expect(result.current.match.session?.currentRound).toBeNull();
    expect(result.current.match.lastCompletedRound).not.toBeNull();
  });

  it('rejects recording a round that is still in progress', () => {
    const {result} = renderHook(() => usePassAndPlayHarness(), {wrapper: providers});

    act(() => {
      result.current.setup.confirmSetup();
      result.current.match.beginMatch();
    });

    let startOutcome: ReturnType<typeof result.current.match.startRoundWithWord>;
    act(() => {
      startOutcome = result.current.match.startRoundWithWord('cat');
    });
    expect(startOutcome!).toEqual({ok: true});

    let recordOutcome: ReturnType<typeof result.current.match.recordCompletedRound>;
    act(() => {
      recordOutcome = result.current.match.recordCompletedRound();
    });

    expect(recordOutcome!).toEqual({
      ok: false,
      message: 'This round is still in progress.',
    });
  });

  it('surfaces dictionary errors for invalid starting words and moves', () => {
    const {result} = renderHook(() => usePassAndPlayHarness(), {wrapper: providers});

    act(() => {
      result.current.setup.confirmSetup();
      result.current.match.beginMatch();
    });

    let badStartMessage: string | undefined;
    act(() => {
      const badStart = result.current.match.startRoundWithWord('car');
      if (!badStart.ok) {
        badStartMessage = badStart.message;
      }
    });
    expect(badStartMessage).toBe('That word is not in the dictionary.');

    act(() => {
      result.current.match.startRoundWithWord('cat');
    });

    let badMoveMessage: string | undefined;
    act(() => {
      const badMove = result.current.match.submitMove('car');
      if (!badMove.ok) {
        badMoveMessage = badMove.message;
      }
    });
    expect(badMoveMessage).toBe('That word is not in the dictionary.');
  });

  it('clears the session when a match is abandoned', () => {
    const {result} = renderHook(() => usePassAndPlayHarness(), {wrapper: providers});

    act(() => {
      result.current.setup.confirmSetup();
      result.current.match.beginMatch();
      result.current.match.startRoundWithWord('cat');
      result.current.match.abandonMatch();
    });

    expect(result.current.match.session).toBeNull();
    expect(result.current.match.wordHistory).toHaveLength(0);
  });
});