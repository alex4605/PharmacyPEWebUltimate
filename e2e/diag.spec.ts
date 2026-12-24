import { test } from '@playwright/test';
import express from 'express';
import type { AddressInfo } from 'node:net';
// real server failures, no route interception at all
for (const fail of ['503', 'drop']) for (const fix of ['none', 'fetch-reload', 'fetch-plain', 'wait30']) {
  test(`diag ${fail} ${fix}`, async ({ page }) => {
    test.setTimeout(60000);
    const app = express(); let n = 0;
    app.use((req, res, next) => {
      if (/PharmacyGameApp/.test(req.url) && ++n === 1) { if (fail === '503') return void res.status(503).send('x'); return void req.socket.destroy(); }
      next();
    });
    app.use(express.static('dist'));
    const srv = app.listen(0);
    const base = `http://localhost:${(srv.address() as AddressInfo).port}`;
    await page.goto(base + '/#counter');
    await page.getByRole('button', { name: /到你手上之前/ }).first().click();
    await page.getByRole('alert').waitFor();
    const links = await page.evaluate(async (fix) => {
      const l = [...document.querySelectorAll<HTMLLinkElement>('link[rel=modulepreload]')].map((x) => x.href);
      if (fix.startsWith('fetch')) await Promise.all(l.map((u) => fetch(u, fix === 'fetch-reload' ? { cache: 'reload' } : {}).then((r) => r.text())));
      return l.map((u) => u.split('/').pop());
    }, fix);
    const hitsBefore = n;
    await page.waitForTimeout(3500);
    const ok = await page.getByRole('alert').count() === 0;
    let later = '';
    if (!ok && fix === 'wait30') { await page.waitForTimeout(31000); await page.getByRole('button', { name: /到你手上之前/ }).first().click(); await page.waitForTimeout(1500); later = `reopen ok=${await page.getByRole('alert').count() === 0}`; }
    console.log(`DIAG ${fail} ${fix} recovered=${ok} hitsBefore=${hitsBefore} hits=${n} ${later} links=${links}`);
    srv.close();
  });
}
