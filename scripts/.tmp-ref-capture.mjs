import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

await mkdir('artifacts/refs/sapgoodenergy', { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto('https://styles.refero.design/style/0cead5f0-0a56-401f-b637-81d1fe457259', {
  waitUntil: 'networkidle',
  timeout: 90000,
});
await page.waitForTimeout(3000);
console.log('title:', await page.title());
console.log('height:', await page.evaluate(() => document.documentElement.scrollHeight));
await page.screenshot({ path: 'artifacts/refs/sapgoodenergy/refero-desktop-top.png' });
await page.screenshot({ path: 'artifacts/refs/sapgoodenergy/refero-desktop-full.png', fullPage: true });
const imgs = await page.evaluate(() =>
  [...document.images]
    .filter((i) => i.naturalWidth > 100)
    .map((i) => ({ src: i.currentSrc || i.src, w: i.naturalWidth, h: i.naturalHeight, alt: i.alt }))
);
console.log(JSON.stringify(imgs.slice(0, 40), null, 2));
console.log('errors:', errors);
await browser.close();
