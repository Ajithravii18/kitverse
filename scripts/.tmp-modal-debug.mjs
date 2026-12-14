import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://127.0.0.1:5174/', { waitUntil: 'networkidle' });
await page.waitForTimeout(2600);
await page.locator('#featured-kits .sap-product-open').first().click();
await page.waitForTimeout(800);
const info = await page.locator('dialog[open]').evaluate((el) => {
  const cs = getComputedStyle(el);
  return {
    className: el.className,
    background: cs.background,
    backgroundColor: cs.backgroundColor,
    paperVar: cs.getPropertyValue('--kv-paper-rgb'),
    color: cs.color,
    inkVar: cs.getPropertyValue('--kv-ink-rgb'),
    matched: [...document.styleSheets].flatMap((sheet) => {
      try {
        return [...sheet.cssRules].filter((rule) => rule.selectorText && el.matches(rule.selectorText) && /background/.test(rule.cssText)).map((rule) => rule.cssText.slice(0, 220));
      } catch { return []; }
    }).slice(0, 10),
  };
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
