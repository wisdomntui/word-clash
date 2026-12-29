/**
 * Pass-and-play E2E helpers. Word chains assume entries in the production
 * SCOWL en_GB-ise list (`@word-clash/dictionary`, e.g. cat → cot → cut).
 */
import {expect, type Page} from '@playwright/test';

const FIXED_CLOCK_TIME = new Date('2026-01-01T12:00:00Z');

export type StartMatchOptions = {
  rounds?: 3 | 5 | 10;
  turnSeconds?: 10 | 15 | 20 | 30;
  players?: string[];
};

export async function prepareFreshSession(page: Page): Promise<void> {
  await page.goto('/');
  await expect(
    page.getByRole('link', {name: 'Play with Friends'}),
  ).toBeVisible();
}

export async function installGameplayClock(page: Page): Promise<void> {
  await page.clock.install({time: FIXED_CLOCK_TIME});
}

export async function startNewMatch(
  page: Page,
  options: StartMatchOptions = {},
): Promise<void> {
  const {rounds = 3, turnSeconds = 30, players} = options;

  await prepareFreshSession(page);
  await page.getByRole('link', {name: 'Play with Friends'}).click();
  await expect(page.getByRole('heading', {name: 'Play a Game'})).toBeVisible();

  const roundsGroup = page.getByRole('group', {name: 'Number of rounds'});
  await roundsGroup.getByRole('button', {name: String(rounds), exact: true}).click();

  const turnGroup = page.getByRole('group', {name: 'Turn time'});
  await turnGroup.getByRole('button', {name: `${turnSeconds}s`}).click();

  await page.getByRole('button', {name: 'Continue'}).click();
  await expect(page.getByRole('heading', {name: 'Add Players'})).toBeVisible();

  if (players) {
    for (let index = 0; index < players.length; index += 1) {
      const name = players[index];
      if (!name) {
        continue;
      }
      await page.getByLabel(`Player ${index + 1} name`).fill(name);
    }
  }

  await page.getByRole('button', {name: 'Start Game'}).click();
  await expect(page.getByRole('heading', {name: 'Starting Word'})).toBeVisible();
}

export async function dismissBriefingIfPresent(page: Page): Promise<void> {
  const startPlaying = page.getByRole('button', {name: 'Start playing'});
  try {
    await startPlaying.waitFor({state: 'visible', timeout: 2_500});
    await startPlaying.click();
  } catch {
    // Round resumed directly on /play when briefing was already seen.
  }
}

export async function confirmLeaveMatch(page: Page): Promise<void> {
  await page
    .getByRole('dialog')
    .getByRole('button', {name: 'Leave', exact: true})
    .click();
}

export async function startRound(page: Page, startingWord: string): Promise<void> {
  await page.getByLabel('Starting word').fill(startingWord);
  await page.getByRole('button', {name: 'Start Round'}).click();
  await dismissBriefingIfPresent(page);
  await expect(page.getByLabel('Enter a word')).toBeVisible();
}

export async function submitWord(page: Page, word: string): Promise<void> {
  await page.getByLabel('Enter a word').fill(word);
  await page.getByRole('button', {name: 'Submit'}).click();
}

export async function expectActivePlayer(
  page: Page,
  playerName: string,
): Promise<void> {
  await expect(page.getByText(`Pass to ${playerName}.`)).toBeVisible();
}

export async function winRoundByTimeout(
  page: Page,
  turnSeconds: number = 30,
): Promise<void> {
  await page.clock.fastForward((turnSeconds + 2) * 1_000);
  await expect(page.getByRole('heading', {name: 'Round Complete!'})).toBeVisible({
    timeout: 20_000,
  });
}

/** Assumes play is active with Player 1 to move. */
export async function winCurrentRoundAsPlayerOne(
  page: Page,
  move: string,
  turnSeconds: number = 30,
): Promise<void> {
  await expectActivePlayer(page, 'Player 1');
  await submitWord(page, move);
  await expectActivePlayer(page, 'Player 2');
  await winRoundByTimeout(page, turnSeconds);
}

/** Starts a round, then Player 1 moves once and Player 2 times out. */
export async function winRoundAsPlayerOne(
  page: Page,
  options: {
    startingWord?: string;
    move?: string;
    turnSeconds?: number;
  } = {},
): Promise<void> {
  const {startingWord = 'cat', move = 'cot', turnSeconds = 30} = options;

  await startRound(page, startingWord);
  await winCurrentRoundAsPlayerOne(page, move, turnSeconds);
}

export async function continueToNextRound(
  page: Page,
  startingWord: string,
): Promise<void> {
  await page.getByRole('button', {name: 'Next Round'}).click();
  await expect(page.getByRole('heading', {name: 'Starting Word'})).toBeVisible();
  await page.getByLabel('Starting word').fill(startingWord);
  await page.getByRole('button', {name: 'Start Round'}).click();
  await expect(page.getByLabel('Enter a word')).toBeVisible();
}

export async function completeThreeRoundMatch(page: Page): Promise<void> {
  await installGameplayClock(page);
  await startNewMatch(page, {rounds: 3, turnSeconds: 30});

  await winRoundAsPlayerOne(page, {startingWord: 'cat', move: 'cot'});
  await expect(page.getByText('+3 pts')).toBeVisible();
  await expect(page.getByText('+1 pt')).toBeVisible();

  await continueToNextRound(page, 'dog');
  await winCurrentRoundAsPlayerOne(page, 'dot');

  await continueToNextRound(page, 'pen');
  await winCurrentRoundAsPlayerOne(page, 'pin');

  await page.getByRole('button', {name: 'Final Scores'}).click();
  await expect(page.getByRole('heading', {name: /Player 1 Wins!/})).toBeVisible();
  await expect(page.getByText('9 pts')).toBeVisible();
}

export async function enterGameplayFromHome(
  page: Page,
  options: StartMatchOptions = {},
): Promise<void> {
  await installGameplayClock(page);
  await startNewMatch(page, options);
  await startRound(page, 'cat');
}