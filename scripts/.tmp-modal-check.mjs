import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.goto('http://127.0.0.1:5174/', { waitUntil: 'networkidle' });
await page.waitForTimeout(2600);

await page.locator('#featured-kits').scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
await page.locator('#featured-kits .sap-product-open').first().click();
await page.waitForTimeout(1600);
const modal = await page.locator('dialog[open]').evaluate((el) => {
  const h2 = el.querySelector('h2');
  const dialogStyle = getComputedStyle(el);
  const h2Style = h2 ? getComputedStyle(h2) : null;
  return {
    dialogBg: dialogStyle.backgroundColor,
    dialogOpacity: dialogStyle.opacity,
    h2Color: h2Style?.color,
    h2Opacity: h2Style?.opacity,
    h2Font: h2Style?.fontFamily,
  };
});
await page.screenshot({ path: 'artifacts/redesign-sap-v2/desktop-modal-fresh.png' });
await page.keyboard.press('Escape');
await page.waitForTimeout(700);

const add = page.locator('#featured-kits .sap-product').first().locator('.sap-add');
await add.click();
await page.waitForTimeout(1000);
const cart = await page.locator('dialog[open]').evaluate((el) => ({
  width: el.getBoundingClientRect().width,
  right: el.getBoundingClientRect().right,
  scrollWidth: el.scrollWidth,
}));
await page.screenshot({ path: 'artifacts/redesign-sap-v2/desktop-cart-fresh.png' });

console.log(JSON.stringify({ modal, cart }, null, 2));
await browser.close();
