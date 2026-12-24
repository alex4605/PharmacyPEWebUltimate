import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import express from 'express';
import { expect, test } from './helpers.ts';

test.use({ serviceWorkers: 'allow' });
test.skip(({ browserName }) => browserName !== 'chromium', 'Service Worker 測試僅支援 Chromium');

test('發布新版後，候藥平板於閒置時自動換新，操作中不打斷', async ({ page }) => {
  const dir = mkdtempSync(join(tmpdir(), 'kiosk-pwa-'));
  cpSync('dist', dir, { recursive: true });
  const app = express();
  app.use(express.static(dir));
  const server = app.listen(0);

  try {
    await page.clock.install();
    await page.goto(`http://localhost:${(server.address() as AddressInfo).port}/#counter`);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await expect
      .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
      .toBe(true);

    // 模擬發布新版：首頁內容與 Service Worker 版本都改變
    const indexPath = join(dir, 'index.html');
    writeFileSync(
      indexPath,
      readFileSync(indexPath, 'utf8').replace('<head>', '<head><meta name="e2e-version" content="2">')
    );
    const swPath = join(dir, 'sw.js');
    const sw = readFileSync(swPath, 'utf8');
    const nextSw = sw.replace(
      /(\{[^{}]*url:"index\.html"[^{}]*\})/,
      (entry) => entry.replace(/revision:"[^"]+"/, 'revision:"e2e-v2"')
    );
    expect(nextSw).not.toBe(sw);
    writeFileSync(swPath, nextSw);

    const newVersion = page.locator('meta[name="e2e-version"]');
    const swapped = page.evaluate(
      () =>
        new Promise<void>((done) =>
          navigator.serviceWorker.addEventListener('controllerchange', () => done(), { once: true })
        )
    );
    await page.clock.fastForward(61 * 60_000);
    await swapped;

    await page.clock.fastForward(50_000);
    await page.keyboard.press('Shift');
    await page.clock.fastForward(50_000);
    await expect(newVersion).toHaveCount(0);

    await page.clock.fastForward(15_000);
    await expect(newVersion).toHaveCount(1);
    await expect(page).toHaveURL(/#counter$/);
    await expect(page.getByText('櫃檯候藥站').first()).toBeVisible();
  } finally {
    server.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('斷網後候藥模式與兩款遊戲仍可開啟', async ({ page, context }) => {
  await page.goto('/#counter');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  for (const [hash, text] of [
    ['#counter', '櫃檯候藥站'],
    ['#play-game', '到你手上之前'],
    ['#play-dispatch', '119 派遣模擬器'],
  ]) {
    await page.goto(`/?offline=${hash.slice(1)}${hash}`);
    await expect(page.getByText(text).first()).toBeVisible();
  }
  await expect(page.frameLocator('iframe').locator('#go')).toBeVisible();
});
