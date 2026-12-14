import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://127.0.0.1:5174/', { waitUntil: 'networkidle' });
await page.waitForTimeout(2600);

const state = () => page.evaluate(() => ({
  hero: document.querySelector('.sap-hero-video')?.paused,
  film: document.querySelector('.sap-film-video')?.paused,
}));

const atTop = await state();
await page.evaluate(() => {
  const el = document.querySelector('#why-kitverse');
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 78, behavior: 'instant' });
});
await page.waitForTimeout(1500);
const atFilm = await state();
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await page.waitForTimeout(1400);
const backTop = await state();

await page.locator('.sap-hero-pause').click();
await page.waitForTimeout(300);
const manualPause = await state();
await page.evaluate(() => {
  const el = document.querySelector('#why-kitverse');
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 78, behavior: 'instant' });
});
await page.waitForTimeout(1000);
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await page.waitForTimeout(1200);
const stillPaused = await state();

console.log(JSON.stringify({ atTop, atFilm, backTop, manualPause, stillPaused }, null, 2));
await browser.close();
