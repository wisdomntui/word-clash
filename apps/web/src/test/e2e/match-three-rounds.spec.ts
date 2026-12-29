import {test, expect} from './fixtures.ts';
import {completeThreeRoundMatch} from './helpers/pass-and-play.ts';

test('completes a three-round match and declares the winner', async ({
  page,
}) => {
  await completeThreeRoundMatch(page);
  await expect(page.getByRole('button', {name: 'Play Again'})).toBeVisible();
});