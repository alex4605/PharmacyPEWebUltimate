import { expect, test } from './helpers.ts';

const quizTitle = '#quiz-modal-title';
const quizButton = /用藥小測驗/;

for (const [hash, text] of [
  ['', '查清用藥'],
  ['#counter', '櫃檯候藥站'],
  ['#play-game', '到你手上之前'],
  ['#play-dispatch', '119 派遣模擬器'],
] as const) {
  test(`畫面可正常開啟：${hash || '首頁'}`, async ({ page }) => {
    await page.goto(`/${hash}`);
    await expect(page.getByText(text).first()).toBeVisible();
    const problems = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      brokenImages: [...document.images]
        .filter((img) => img.complete && img.currentSrc && !img.naturalWidth)
        .map((img) => img.src),
    }));
    expect(problems).toEqual({ overflow: false, brokenImages: [] });
  });
}

test('候藥輪播會自動換下一張', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#counter');
  await expect(page.getByText(/^01 \/ \d+$/)).toBeVisible();
  // 期間持續有操作，避免進入全螢幕而看不到頁碼
  for (let i = 0; i < 4; i += 1) {
    await page.clock.fastForward(30_000);
    await page.keyboard.press('Shift');
  }
  await expect(page.getByText(/^0[2-9] \/ \d+$/)).toBeVisible();
});

test('短片卡住時會自動跳到下一張', async ({ page }) => {
  await page.route('**/stuck.mp4', () => {}); // 永遠不回應
  await page.goto('/#counter');
  await expect(page.getByText(/^01 \/ \d+$/)).toBeVisible();
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        localStorage.setItem(
          'pharmacy_kiosk_slideshow_settings_v1',
          JSON.stringify({ shuffleSlides: false })
        );
        const open = indexedDB.open('pharmacy_kiosk_media_db', 1);
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction('slides', 'readwrite');
          tx.objectStore('slides').put({
            id: 'stuck', title: '卡住的短片', subtitle: '', kind: 'video', sourceType: 'url',
            url: `${location.origin}/stuck.mp4`, mimeType: 'video/mp4', fileSize: 0,
            durationSec: 30, fit: 'contain', enabled: true, order: 0, createdAt: 0,
          });
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        };
      })
  );
  await page.clock.install();
  await page.reload();
  await expect(page.getByText(/^01 \/ \d+$/)).toBeVisible();
  await page.getByRole('button', { name: /下一/ }).first().click();
  await expect(page.locator('video')).toHaveCount(1);
  await page.clock.runFor(25_000);
  await expect(page.locator('video')).toHaveCount(0);
  await expect(page.getByText(/^03 \/ \d+$/)).toBeVisible();
});

test('測驗閒置 2 分鐘自動關閉，下一位從頭開始', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#counter');
  await page.getByRole('button', { name: quizButton }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('button.w-full').first().click();
  await expect(dialog.getByText(/藥師解析/)).toBeVisible();

  await page.clock.fastForward(125_000);
  await expect(page.locator(quizTitle)).toHaveCount(0);

  await page.getByRole('button', { name: quizButton }).first().click();
  await expect(page.locator(quizTitle)).toBeVisible();
  await expect(dialog.getByText(/藥師解析/)).toHaveCount(0);
});

test('119 模擬器：iframe 內操作會延長計時，閒置 3 分鐘回候藥畫面', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#counter');
  await page.getByRole('button', { name: /119/ }).first().click();
  const frame = page.frameLocator('iframe');
  await expect(frame.locator('#go')).toBeVisible();

  await page.clock.fastForward(170_000);
  await frame.locator('#nm').click();
  await page.clock.fastForward(170_000);
  await expect(page.locator('iframe')).toHaveCount(1);
  await page.clock.fastForward(15_000);
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page).toHaveURL(/#counter$/);
});

test('遊戲中重新整理後，閒置仍會回候藥畫面', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#counter');
  await page.getByRole('button', { name: /到你手上之前/ }).first().click();
  await expect(page).toHaveURL(/#play-game$/);
  await page.reload();
  await expect(page.getByText('到你手上之前').first()).toBeVisible();
  await page.clock.fastForward(185_000);
  await expect(page).toHaveURL(/#counter$/);
});

test('直接以網址開啟的遊戲不會被帶走', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#play-game');
  await expect(page.getByText('到你手上之前').first()).toBeVisible();
  await page.clock.fastForward(400_000);
  await expect(page).toHaveURL(/#play-game$/);
});

test.describe('載入失敗', () => {
  test.use({ allowPageErrors: true });

  test('遊戲檔暫時載入失敗會自動恢復', async ({ page }) => {
    await page.clock.install();
    await page.goto('/#counter');
    await expect(page.getByText('櫃檯候藥站').first()).toBeVisible();
    await page.route(/PharmacyGameApp.*\.js/, (route) => route.abort(), { times: 1 });
    await page.getByRole('button', { name: /到你手上之前/ }).first().click();
    await expect(page.getByRole('alert')).toContainText('暫時無法載入');
    await page.clock.fastForward(3_000);
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(page.getByText('到你手上之前').first()).toBeVisible();
  });

  test('遊戲檔持續載入失敗時回到候藥畫面', async ({ page }) => {
    await page.clock.install();
    await page.goto('/#counter');
    await expect(page.getByText('櫃檯候藥站').first()).toBeVisible();
    await page.route(/PharmacyGameApp.*\.js/, (route) => route.abort());
    await page.getByRole('button', { name: /到你手上之前/ }).first().click();
    await expect(page.getByRole('alert')).toBeVisible();
    const reloaded = page.waitForEvent('load');
    await page.clock.fastForward(3_000);
    await reloaded;
    await expect(page.getByRole('alert')).toBeVisible();
    await page.clock.fastForward(31_000);
    await expect(page).toHaveURL(/#counter$/);
    await expect(page.getByText('櫃檯候藥站').first()).toBeVisible();
  });
});
