import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {createTestDictionary} from '../fixtures/dictionary-fixture.ts';
import {PassAndPlayProvider} from '../../context/PassAndPlayProvider.tsx';
import {PassAndPlaySetupProvider} from '../../context/PassAndPlaySetupProvider.tsx';
import {ThemeProvider} from '../../context/ThemeProvider.tsx';
import {PlayerSetupPage} from '../../pages/PlayerSetupPage.tsx';

vi.mock('../../services/load-dictionary.ts', () => ({
  loadDictionary: () => createTestDictionary(),
}));

function renderPlayerSetup() {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/players']}>
        <PassAndPlaySetupProvider>
          <PassAndPlayProvider>
            <Routes>
              <Route path="/players" element={<PlayerSetupPage />} />
              <Route
                path="/start-word"
                element={<div data-testid="start-word-screen" />}
              />
            </Routes>
          </PassAndPlayProvider>
        </PassAndPlaySetupProvider>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe('PlayerSetupPage', () => {
  afterEach(() => {
    cleanup();
  });

  it('blocks Start Game when a player name is empty', async () => {
    const user = userEvent.setup();
    renderPlayerSetup();

    const firstNameInput = screen.getByLabelText('Player 1 name');
    await user.clear(firstNameInput);

    await user.click(screen.getByRole('button', {name: 'Start Game'}));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a player name.');
    expect(screen.queryByTestId('start-word-screen')).not.toBeInTheDocument();
  });

  it('continues to the starting-word step when setup is valid', async () => {
    const user = userEvent.setup();
    renderPlayerSetup();

    await user.click(screen.getByRole('button', {name: 'Start Game'}));

    expect(await screen.findByTestId('start-word-screen')).toBeInTheDocument();
  });
});