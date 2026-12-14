import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const out = 'artifacts/redesign-sap-v2';
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const errors = [];
const failed = [];

function watch(page) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('requestfailed', (req) => {
    if (!/\.mp4/.test(req.url())) {
      failed.push({ url: req.url(), error: req.failure()?.errorText });
    }
  });
}

const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
watch(desktop);

await desktop.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await desktop.waitForTimeout(300);
await desktop.screenshot({ path: `${out}/desktop-intro-1.png` });
await desktop.waitForTimeout(600);
await desktop.screenshot({ path: `${out}/desktop-intro-2.png` });
await desktop.waitForTimeout(1600);
await desktop.screenshot({ path: `${out}/desktop-hero.png` });

async function jump(selector, offset = -78) {
  await desktop.evaluate(
    ([sel, off]) => {
      const el = document.querySelector(sel);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY + off;
      window.scrollTo({ top, behavior: 'instant' });
      if (window.__kitverseLenis) window.__kitverseLenis.scrollTo(top, { immediate: true });
    },
    [selector, offset]
  );
  await desktop.waitForTimeout(1500);
}

await jump('#why-kitverse');
await desktop.screenshot({ path: `${out}/desktop-film-top.png` });
await desktop.evaluate(() => window.scrollBy({ top: 360, behavior: 'instant' }));
await desktop.waitForTimeout(900);
await desktop.screenshot({ path: `${out}/desktop-film-body.png` });
const filmStateBefore = await desktop.evaluate(() => {
  const video = document.querySelector('.sap-film-video');
  return video ? { paused: video.paused, currentTime: video.currentTime, readyState: video.readyState } : null;
});
const filmButton = desktop.locator('#why-kitverse .sap-film-play');
await filmButton.click();
await desktop.waitForTimeout(350);
const filmStatePaused = await desktop.evaluate(() => {
  const video = document.querySelector('.sap-film-video');
  return video ? { paused: video.paused, currentTime: video.currentTime } : null;
});
await filmButton.click();
await desktop.waitForTimeout(700);
const filmStatePlaying = await desktop.evaluate(() => {
  const video = document.querySelector('.sap-film-video');
  return video ? { paused: video.paused, currentTime: video.currentTime } : null;
});
await desktop.screenshot({ path: `${out}/desktop-film-playing.png` });

await jump('#lookbook');
await desktop.screenshot({ path: `${out}/desktop-lookbook-top.png` });
await jump('#lookbook', 520);
await desktop.screenshot({ path: `${out}/desktop-lookbook-cards.png` });
await desktop.locator('.sap-look-card').first().hover();
await desktop.waitForTimeout(500);
await desktop.screenshot({ path: `${out}/desktop-lookbook-hover.png` });
await jump('#lookbook', -520);
await desktop.screenshot({ path: `${out}/desktop-lookbook-grid.png` });

await jump('#featured-kits');
await desktop.locator('.sap-product').first().hover();
await desktop.waitForTimeout(500);
await desktop.screenshot({ path: `${out}/desktop-featured-hover.png` });

await jump('#clubs');
await desktop.locator('.sap-team').nth(2).hover();
await desktop.waitForTimeout(350);
await desktop.screenshot({ path: `${out}/desktop-teams-hover.png` });

await jump('#reviews');
await desktop.screenshot({ path: `${out}/desktop-reviews.png` });

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
watch(mobile);
await mobile.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await mobile.waitForTimeout(2200);
await mobile.screenshot({ path: `${out}/mobile-hero.png` });

async function jumpMobile(selector, offset = -72) {
  await mobile.evaluate(
    ([sel, off]) => {
      const el = document.querySelector(sel);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY + off;
      window.scrollTo({ top, behavior: 'instant' });
    },
    [selector, offset]
  );
  await mobile.waitForTimeout(1200);
}

await jumpMobile('#why-kitverse');
await mobile.screenshot({ path: `${out}/mobile-film-top.png` });
await mobile.evaluate(() => window.scrollBy({ top: 280, behavior: 'instant' }));
await mobile.waitForTimeout(800);
await mobile.screenshot({ path: `${out}/mobile-film-body.png` });
await jumpMobile('#lookbook');
await mobile.screenshot({ path: `${out}/mobile-lookbook-top.png` });
await jumpMobile('#lookbook', 430);
await mobile.screenshot({ path: `${out}/mobile-lookbook-cards.png` });
await jumpMobile('#lookbook', -430);
await mobile.screenshot({ path: `${out}/mobile-lookbook-grid.png` });

const mobileMetrics = await mobile.evaluate(() => ({
  overflow: document.documentElement.scrollWidth - window.innerWidth,
  wordmarkHeight: document.querySelector('.sap-wordmark')?.getBoundingClientRect().height,
  wordmarkFont: getComputedStyle(document.querySelector('.sap-wordmark')).fontSize,
}));

await writeFile(
  `${out}/report.json`,
  JSON.stringify(
    {
      filmStateBefore,
      filmStatePaused,
      filmStatePlaying,
      mobileMetrics,
      errors,
      failed,
    },
    null,
    2
  )
);

await browser.close();
console.log(
  JSON.stringify(
    {
      filmStateBefore,
      filmStatePaused,
      filmStatePlaying,
      mobileMetrics,
      errors,
      failed,
    },
    null,
    2
  )
);
