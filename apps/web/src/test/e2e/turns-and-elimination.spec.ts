import {test, expect} from './fixtures.ts';
import {
  enterGameplayFromHome,
  expectActivePlayer,
  submitWord,
  winCurrentRoundAsPlayerOne,
  winRoundByTimeout,
} from './helpers/pass-and-play.ts';

test('switches turns after a valid move', async ({page}) => {
  await enterGameplayFromHome(page, {rounds: 3, turnSeconds: 30});

  await expectActivePlayer(page, 'Player 1');
  await submitWord(page, 'cot');
  await expectActivePlayer(page, 'Player 2');
});

test('eliminates a player on timeout and records round scores', async ({
  page,
}) => {
  await enterGameplayFromHome(page, {rounds: 3, turnSeconds: 30});
  await winCurrentRoundAsPlayerOne(page, 'cot');

  await expect(page.getByText('+3 pts')).toBeVisible();
  await expect(page.getByText('+1 pt')).toBeVisible();
});

test('expires the active turn when time runs out before any move', async ({
  page,
}) => {
  await enterGameplayFromHome(page, {rounds: 3, turnSeconds: 10});
  await expectActivePlayer(page, 'Player 1');
  await winRoundByTimeout(page, 10);
  await expect(page.getByRole('heading', {name: 'Round Complete!'})).toBeVisible();
  await expect(page.getByText('+3 pts')).toBeVisible();
});