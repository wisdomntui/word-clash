import {test, expect} from './fixtures.ts';
import {
  enterGameplayFromHome,
  prepareFreshSession,
  startNewMatch,
  submitWord,
} from './helpers/pass-and-play.ts';

test.describe('game creation and player setup', () => {
  test('creates a local pass-and-play match through setup screens', async ({
    page,
  }) => {
    await prepareFreshSession(page);
    await page.getByRole('link', {name: 'Play with Friends'}).click();
    await expect(page.getByRole('heading', {name: 'Play a Game'})).toBeVisible();

    await page.getByRole('button', {name: 'Continue'}).click();
    await expect(page.getByRole('heading', {name: 'Add Players'})).toBeVisible();
    await expect(page.getByLabel('Player 1 name')).toHaveValue('Player 1');

    await page.getByRole('button', {name: 'Start Game'}).click();
    await expect(page.getByRole('heading', {name: 'Starting Word'})).toBeVisible();
  });

  test('blocks Start Game when a player name is empty', async ({page}) => {
    await prepareFreshSession(page);
    await page.getByRole('link', {name: 'Play with Friends'}).click();
    await page.getByRole('button', {name: 'Continue'}).click();
    await page.getByLabel('Player 2 name').fill('   ');
    await page.getByRole('button', {name: 'Start Game'}).click();
    await expect(page.getByRole('heading', {name: 'Add Players'})).toBeVisible();
    await expect(page.getByText('Enter a player name.')).toBeVisible();
  });
});

test.describe('word validation', () => {
  test('rejects an invalid starting word', async ({page}) => {
    await startNewMatch(page, {rounds: 3, turnSeconds: 30});
    await page.getByLabel('Starting word').fill('xyzzy');
    await page.getByRole('button', {name: 'Start Round'}).click();
    await expect(
      page.getByText('That word is not in the dictionary.'),
    ).toBeVisible();
  });

  test('rejects invalid moves during play', async ({page}) => {
    await enterGameplayFromHome(page, {rounds: 3, turnSeconds: 30});

    await submitWord(page, 'dog');
    await expect(page.getByText('Change exactly one letter.')).toBeVisible();

    await page.getByLabel('Enter a word').fill('');
    await submitWord(page, 'caq');
    await expect(page.getByRole('alert')).toHaveText(
      'That word is not in the dictionary.',
    );

    await page.getByLabel('Enter a word').fill('cot');
    await page.getByRole('button', {name: 'Submit'}).click();
    await expect(page.getByText('Pass to Player 2.')).toBeVisible();

    await submitWord(page, 'cat');
    await expect(page.getByText('That word was already used this round.')).toBeVisible();
  });
});