import {test, expect} from './fixtures.ts';
import {
  confirmLeaveMatch,
  enterGameplayFromHome,
  startNewMatch,
  winCurrentRoundAsPlayerOne,
} from './helpers/pass-and-play.ts';

test.describe('leave match confirmation', () => {
  test('stays in the match when exit is cancelled from play', async ({
    page,
  }) => {
    await enterGameplayFromHome(page, {rounds: 3, turnSeconds: 30});
    await page.getByRole('button', {name: 'Back'}).click();
    await expect(page.getByRole('heading', {name: 'Leave this match?'})).toBeVisible();

    await page.getByRole('button', {name: 'Stay'}).click();
    await expect(page.getByLabel('Enter a word')).toBeVisible();
    await expect(page.getByText('Pass to Player 1.')).toBeVisible();
  });

  test('abandons the match and returns home when exit is confirmed', async ({
    page,
  }) => {
    await enterGameplayFromHome(page, {rounds: 3, turnSeconds: 30});
    await page.getByRole('button', {name: 'Back'}).click();
    await confirmLeaveMatch(page);

    await expect(
      page.getByRole('link', {name: 'Play with Friends'}),
    ).toBeVisible();

    await page.getByRole('link', {name: 'Play with Friends'}).click();
    await page.getByRole('button', {name: 'Continue'}).click();
    await expect(page.getByLabel('Player 1 name')).toHaveValue('Player 1');
    await expect(page.getByRole('heading', {name: 'Add Players'})).toBeVisible();
  });

  test('supports leave and stay from round result', async ({page}) => {
    await enterGameplayFromHome(page, {rounds: 3, turnSeconds: 30});
    await winCurrentRoundAsPlayerOne(page, 'cot');

    await page.getByRole('button', {name: 'Leave match'}).click();
    await expect(page.getByRole('heading', {name: 'Leave this match?'})).toBeVisible();
    await page.getByRole('button', {name: 'Stay'}).click();
    await expect(page.getByRole('heading', {name: 'Round Complete!'})).toBeVisible();

    await page.getByRole('button', {name: 'Leave match'}).click();
    await confirmLeaveMatch(page);
    await expect(
      page.getByRole('link', {name: 'Play with Friends'}),
    ).toBeVisible();
  });

  test('supports leave from instructions before first round', async ({page}) => {
    await startNewMatch(page, {rounds: 3, turnSeconds: 30});
    await page.getByLabel('Starting word').fill('cat');
    await page.getByRole('button', {name: 'Start Round'}).click();
    await expect(page.getByRole('heading', {name: 'How to Play'})).toBeVisible();

    await page.getByRole('button', {name: 'Leave match'}).click();
    await confirmLeaveMatch(page);
    await expect(
      page.getByRole('link', {name: 'Play with Friends'}),
    ).toBeVisible();
  });
});