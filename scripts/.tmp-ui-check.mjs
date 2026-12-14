import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const out = 'artifacts/redesign-sap-v2';

const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await desktop.goto('http://127.0.0.1:5174/', { waitUntil: 'networkidle' });
await desktop.waitForTimeout(2600);
await desktop.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
await desktop.waitForTimeout(1200);
await desktop.screenshot({ path: `${out}/desktop-footer.png` });

await desktop.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await desktop.waitForTimeout(700);
await desktop.locator('.sap-search-link').first().click().catch(() => {});
await desktop.waitForTimeout(700);
await desktop.screenshot({ path: `${out}/desktop-search.png` });
await desktop.keyboard.press('Escape');
await desktop.waitForTimeout(600);

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await mobile.goto('http://127.0.0.1:5174/', { waitUntil: 'networkidle' });
await mobile.waitForTimeout(2400);
await mobile.locator('.sap-menu-toggle').click();
await mobile.waitForTimeout(700);
await mobile.screenshot({ path: `${out}/mobile-menu.png` });

await mobile.locator('.sap-menu-toggle').click().catch(() => {});
await mobile.waitForTimeout(600);
await mobile.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
await mobile.waitForTimeout(900);
await mobile.screenshot({ path: `${out}/mobile-footer.png` });

console.log('captured');
await browser.close();
