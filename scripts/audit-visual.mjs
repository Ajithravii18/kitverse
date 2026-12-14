import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const base = 'http://127.0.0.1:5174';
const shots = 'artifacts/audit';
await mkdir(shots, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const results = [];

const homeSections = [
  ['about', '#about-kitverse'],
  ['featured', '#featured-kits'],
  ['category', '#shop-by-category'],
  ['new-season', '#new-season-prototypes'],
  ['choose-team', '#choose-by-team'],
  ['match-shorts', '#match-shorts'],
  ['track-pants', '#track-pants'],
  ['quality', '#quality-grades'],
];

for (const vp of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'mobile-narrow', width: 375, height: 812 },
  { name: 'mobile-wide', width: 430, height: 932 },
]) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  for (const path of ['/', '/shop']) {
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(900);

    const metrics = await page.evaluate(() => {
      const doc = document.documentElement;
      const body = document.body;
      const overflowers = [...document.querySelectorAll('body *')]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.right > window.innerWidth + 1;
        })
        .slice(0, 12)
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} right=${Math.round(el.getBoundingClientRect().right)}`);

      const h1 = document.querySelector('h1, h2');
      const h3 = document.querySelector('h3');
      const price = document.querySelector('.font-mono');
      const title = document.querySelector('article h3');
      const titleStyle = title ? getComputedStyle(title) : null;
      const titleOverflow = title ? title.scrollHeight > title.clientHeight + 1 : null;

      return {
        scrollWidth: doc.scrollWidth,
        innerWidth: window.innerWidth,
        bodyScrollWidth: body.scrollWidth,
        fontsLoaded: {
          inter: document.fonts.check('14px Inter'),
          interTight: document.fonts.check('700 14px "Inter Tight"'),
          interTight600: document.fonts.check('600 14px "Inter Tight"'),
          mono: document.fonts.check('12px "IBM Plex Mono"'),
        },
        cardCount: document.querySelectorAll('article').length,
        headerRight: document.querySelector('header')?.lastElementChild?.lastElementChild?.getBoundingClientRect().right,
        bodyFont: getComputedStyle(body).fontFamily,
        h1Font: h1 ? getComputedStyle(h1).fontFamily : null,
        h3Font: h3 ? getComputedStyle(h3).fontFamily : null,
        monoFont: price ? getComputedStyle(price).fontFamily : null,
        titleLineClamp: titleStyle ? titleStyle.webkitLineClamp : null,
        titleClamped: titleOverflow,
        overflowers,
        navHeight: document.querySelector('header')?.getBoundingClientRect().height,
        tickerText: document.querySelector('[aria-label="Store announcements"]')?.innerText.slice(0, 120),
      };
    });

    await page.screenshot({ path: `${shots}/${vp.name}${path === '/' ? '-home' : '-shop'}.png`, fullPage: false });
    await page.screenshot({ path: `${shots}/${vp.name}${path === '/' ? '-home' : '-shop'}-full.png`, fullPage: true });

    const sectionMetrics = [];
    if (path === '/') {
      for (const [name, selector] of homeSections) {
        const el = page.locator(selector);
        if ((await el.count()) === 0) {
          sectionMetrics.push({ name, missing: true });
          continue;
        }
        await el.scrollIntoViewIfNeeded();
        await page.waitForTimeout(200);
        const box = await el.boundingBox();
        const overflow = await page.evaluate(() => {
          const items = [...document.querySelectorAll('body *')]
            .filter((node) => {
              const r = node.getBoundingClientRect();
              return r.width > 0 && r.right > window.innerWidth + 1;
            })
            .slice(0, 6)
            .map((node) => `${node.tagName.toLowerCase()}.${String(node.className).slice(0, 50)}`);
          return { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, items };
        });
        sectionMetrics.push({ name, box, overflow });
        await page.screenshot({ path: `${shots}/${vp.name}-${name}.png`, fullPage: false });
      }
    }

    results.push({ viewport: vp.name, path, ...metrics, sectionMetrics, errors: errors.slice(0, 5) });
  }
  await page.close();
}

await browser.close();

const summary = results.map((r) => ({
  viewport: r.viewport,
  path: r.path,
  errors: r.errors.length,
  horizontalOverflow: r.scrollWidth > r.innerWidth,
  fonts: r.fontsLoaded,
  h3: r.h3Font,
  titleClamp: r.titleLineClamp,
}));
console.log('AUDIT SUMMARY');
console.log(JSON.stringify(summary, null, 2));
console.log('FULL RESULTS');
console.log(JSON.stringify(results, null, 2));
