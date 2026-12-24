import { test } from '@playwright/test';
for (const mode of ['abort', '404', 'abort-clock']) {
  test(`diag ${mode}`, async ({ page }) => {
    const t0 = Date.now();
    const log = (m: string) => console.log(`DIAG ${mode} +${Date.now() - t0} ${m}`);
    page.on('pageerror', (e) => log('pageerror ' + e.message));
    page.on('console', (m) => log('console ' + m.text().slice(0, 200)));
    page.on('load', () => log('load ' + page.url()));
    page.on('request', (r) => /Pharmacy|index|:4173\/$/.test(r.url()) && log('req ' + r.url()));
    page.on('requestfailed', (r) => log('reqfailed ' + r.url() + ' ' + r.failure()?.errorText));
    page.on('response', (r) => /PharmacyGameApp/.test(r.url()) && log(`resp ${r.status()} sw=${r.fromServiceWorker()}`));
    await page.route(/^https:\/\//, (r) => r.abort());
    if (mode === 'abort-clock') await page.clock.install();
    await page.goto('/#counter');
    await page.getByText('櫃檯候藥站').first().waitFor();
    let n = 0;
    await page.route(/PharmacyGameApp.*\.js/, (r) => {
      n += 1;
      log(`route hit ${n}`);
      if (n > 1) return r.continue();
      return mode === '404' ? r.fulfill({ status: 404, body: 'x' }) : r.abort();
    });
    await page.getByRole('button', { name: /到你手上之前/ }).first().click();
    await page.waitForTimeout(500);
    if (mode === 'abort-clock') await page.clock.fastForward(3000);
    await page.waitForTimeout(5000);
    log('final ' + (await page.evaluate(() => document.body.innerText.slice(0, 60) + ' count=' + sessionStorage.pharmacy_crash_count)));
  });
}
