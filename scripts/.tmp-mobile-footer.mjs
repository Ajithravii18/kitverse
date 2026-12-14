import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const out = 'artifacts/redesign-sap-v2';
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await mobile.goto('http://127.0.0.1:5174/', { waitUntil: 'networkidle' });
await mobile.waitForTimeout(2400);
await mobile.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
await mobile.waitForTimeout(900);
await mobile.screenshot({ path: `${out}/mobile-footer-check.png` });

await mobile.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await mobile.waitForTimeout(500);
await mobile.locator('.sap-bag-btn').click();
await mobile.waitForTimeout(700);
await mobile.screenshot({ path: `${out}/mobile-cart-empty.png` });
console.log('captured');
await browser.close();
