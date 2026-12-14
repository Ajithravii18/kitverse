import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const out = 'artifacts/redesign-sap';
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const errors = [];
const pageErrors = [];
const failed = [];

async function makePage(viewport) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('requestfailed', (req) => {
    const error = req.failure()?.errorText;
    // Browsers cancel byte-range media requests once metadata/buffering is satisfied.
    if (/\.mp4($|\?)/.test(req.url()) && error === 'net::ERR_ABORTED') return;
    failed.push({ url: req.url(), error });
  });
  await page.goto('http://127.0.0.1:5174/', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(2500);
  return page;
}

async function scrollThrough(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = 700;
  for (let y = 0; y < height; y += step) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(90);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(400);
}

async function shotSection(page, selector, name) {
  const loc = page.locator(selector).first();
  await loc.scrollIntoViewIfNeeded();
  await page.waitForTimeout(750);
  await page.screenshot({ path: `${out}/${name}.png`, animations: 'disabled' });
}

const desktop = await makePage({ width: 1440, height: 900 });
await desktop.screenshot({ path: `${out}/desktop-hero.png`, animations: 'disabled' });

const desktopMetrics = await desktop.evaluate(() => {
  const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  const wordmark = document.querySelector('.sap-wordmark');
  const h2 = document.querySelector('.sap-display');
  const body = getComputedStyle(document.querySelector('.sap-page'));
  const menuToggle = document.querySelector('.sap-menu-toggle');
  return {
    title: document.title,
    overflow,
    viewport: { w: window.innerWidth, h: window.innerHeight },
    scrollHeight: document.documentElement.scrollHeight,
    wordmarkFont: wordmark ? getComputedStyle(wordmark).fontFamily : null,
    wordmarkSize: wordmark ? getComputedStyle(wordmark).fontSize : null,
    h2Font: h2 ? getComputedStyle(h2).fontFamily : null,
    bodyFont: body.fontFamily,
    menuToggleDisplay: menuToggle ? getComputedStyle(menuToggle).display : null,
    fonts: {
      interTight: document.fonts.check('800 16px "Inter Tight"'),
      plex: document.fonts.check('400 16px "IBM Plex Sans"'),
    },
  };
});

await scrollThrough(desktop);
await desktop.screenshot({ path: `${out}/desktop-full.png`, fullPage: true, animations: 'disabled' });

for (const [selector, name] of [
  ['#why-kitverse', 'desktop-film'],
  ['#featured-kits', 'desktop-featured'],
  ['#lookbook', 'desktop-lookbook'],
  ['#silhouettes', 'desktop-categories'],
  ['#archive', 'desktop-archive'],
  ['#clubs', 'desktop-teams'],
  ['#quality-grades', 'desktop-grades'],
  ['#reviews', 'desktop-reviews'],
  ['#newsletter', 'desktop-newsletter'],
]) {
  await shotSection(desktop, selector, name);
}

const filmControlLabel = await desktop
  .locator('#why-kitverse .sap-film-play')
  .getAttribute('aria-label')
  .catch(() => '');
const filmVideoState = await desktop.evaluate(() => {
  const video = document.querySelector('.sap-film-video');
  return video
    ? { paused: video.paused, readyState: video.readyState, currentTime: video.currentTime }
    : null;
});

// fixed nav state
await desktop.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }));
await desktop.waitForTimeout(600);
const fixedNavVisible = await desktop.locator('.sap-fixed-header').count();
await desktop.screenshot({ path: `${out}/desktop-fixed-nav.png`, animations: 'disabled' });

// search overlay
await desktop.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await desktop.waitForTimeout(300);
await desktop.locator('.sap-hero-nav .sap-search-link').click();
await desktop.waitForTimeout(500);
await desktop.screenshot({ path: `${out}/desktop-search.png`, animations: 'disabled' });
const searchFocused = await desktop.evaluate(() => document.activeElement?.id === 'sap-search-input');
await desktop.keyboard.press('Escape');
await desktop.waitForTimeout(350);
const searchClosed = (await desktop.locator('.sap-overlay').count()) === 0;

// wishlist + add to bag
await desktop.locator('#featured-kits').scrollIntoViewIfNeeded();
await desktop.waitForTimeout(700);
await desktop.locator('#featured-kits .sap-wish').first().click();
await desktop.waitForTimeout(250);
const wishlistActive = await desktop.locator('#featured-kits .sap-wish').first().getAttribute('aria-pressed');
const toastWish = await desktop.locator('.sap-toast').innerText().catch(() => '');
await desktop.locator('#featured-kits .sap-add').first().click();
await desktop.waitForTimeout(900);
const cartOpen = (await desktop.locator('dialog[open]').count()) > 0;
const cartDialogText = await desktop.locator('dialog[open]').innerText().catch(() => '');
await desktop.screenshot({ path: `${out}/desktop-cart.png`, animations: 'disabled' });
await desktop.keyboard.press('Escape');
await desktop.waitForTimeout(600);

// product modal
await desktop.locator('#featured-kits .sap-product-open').first().click();
await desktop.waitForTimeout(800);
const modalOpen = (await desktop.locator('dialog[open]').count()) > 0;
await desktop.screenshot({ path: `${out}/desktop-modal.png`, animations: 'disabled' });
await desktop.keyboard.press('Escape');
await desktop.waitForTimeout(500);

// teams show more
await desktop.locator('#clubs').scrollIntoViewIfNeeded();
await desktop.waitForTimeout(600);
const teamCountBefore = await desktop.locator('.sap-team').count();
const moreButton = desktop.locator('.sap-teams-more .sap-button');
const moreLabel = await moreButton.innerText();
await moreButton.click();
await desktop.waitForTimeout(500);
const teamCountAfter = await desktop.locator('.sap-team').count();

// newsletter
await desktop.locator('#newsletter').scrollIntoViewIfNeeded();
await desktop.waitForTimeout(600);
await desktop.locator('#sap-newsletter-email').fill('collector@example.com');
await desktop.locator('.sap-newsletter-form button[type=submit]').click();
await desktop.waitForTimeout(300);
const toastSubscribe = await desktop.locator('.sap-toast').innerText().catch(() => '');
const emailCleared = await desktop.locator('#sap-newsletter-email').inputValue();

const mobile = await makePage({ width: 390, height: 844 });
await mobile.screenshot({ path: `${out}/mobile-hero.png`, animations: 'disabled' });
const mobileMetrics = await mobile.evaluate(() => ({
  overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  scrollHeight: document.documentElement.scrollHeight,
  menuToggleDisplay: getComputedStyle(document.querySelector('.sap-menu-toggle')).display,
  heroStage: (() => {
    const el = document.querySelector('.sap-hero-stage');
    const r = el.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height) };
  })(),
  wordmarkSize: getComputedStyle(document.querySelector('.sap-wordmark')).fontSize,
}));

await scrollThrough(mobile);
await mobile.screenshot({ path: `${out}/mobile-full.png`, fullPage: true, animations: 'disabled' });

for (const [selector, name] of [
  ['#why-kitverse', 'mobile-film'],
  ['#featured-kits', 'mobile-featured'],
  ['#lookbook', 'mobile-lookbook'],
  ['#silhouettes', 'mobile-categories'],
  ['#clubs', 'mobile-teams'],
  ['#quality-grades', 'mobile-grades'],
  ['#newsletter', 'mobile-newsletter'],
]) {
  await shotSection(mobile, selector, name);
}

// mobile menu
await mobile.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await mobile.waitForTimeout(300);
await mobile.locator('.sap-hero-nav .sap-menu-toggle').click();
await mobile.waitForTimeout(500);
await mobile.screenshot({ path: `${out}/mobile-menu.png`, animations: 'disabled' });
const mobileMenuLinks = await mobile.locator('.sap-menu-link').count();
await mobile.keyboard.press('Escape');
await mobile.waitForTimeout(300);

const report = {
  desktopMetrics,
  mobileMetrics,
  filmControlLabel,
  filmVideoState,
  fixedNavVisible,
  searchFocused,
  searchClosed,
  wishlistActive,
  toastWish,
  cartOpen,
  cartDialogExcerpt: cartDialogText.slice(0, 260),
  modalOpen,
  teamCountBefore,
  moreLabel,
  teamCountAfter,
  toastSubscribe,
  emailCleared,
  mobileMenuLinks,
  consoleErrors: [...new Set(errors)],
  pageErrors,
  failedRequests: failed.filter((item) => !item.url.includes('favicon')).slice(0, 20),
};

console.log(JSON.stringify(report, null, 2));
await writeFile(`${out}/report.json`, JSON.stringify(report, null, 2));
await browser.close();
