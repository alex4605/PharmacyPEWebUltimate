import { expect, test as base } from '@playwright/test';

/** 不依賴外部字型服務，並確保頁面沒有未預期的程式錯誤 */
export const test = base.extend<{ allowPageErrors: boolean }>({
  allowPageErrors: [false, { option: true }],
  page: async ({ page, allowPageErrors }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route(/^https:\/\//, (route) => route.abort());
    await use(page);
    if (!allowPageErrors) expect(errors).toEqual([]);
  },
});

export { expect };
