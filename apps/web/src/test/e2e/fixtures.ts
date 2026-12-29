import {test as base} from '@playwright/test';

export const test = base.extend({
  context: async ({context}, use) => {
    await context.clearCookies();
    await use(context);
  },
  page: async ({page}, use) => {
    await page.addInitScript(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await use(page);
  },
});

export {expect} from '@playwright/test';