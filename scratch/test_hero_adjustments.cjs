const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });

  // 1. Desktop 1440
  const context1440 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page1440 = await context1440.newPage();
  await page1440.goto('http://localhost:5174/', { waitUntil: 'networkidle' });
  await page1440.waitForTimeout(1000);
  await page1440.screenshot({ path: 'scratch/hero_adjusted_1440.png' });
  await context1440.close();

  // 2. Laptop 1366
  const context1366 = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page1366 = await context1366.newPage();
  await page1366.goto('http://localhost:5174/', { waitUntil: 'networkidle' });
  await page1366.waitForTimeout(1000);
  await page1366.screenshot({ path: 'scratch/hero_adjusted_1366.png' });
  await context1366.close();

  // 3. Mobile 390
  const contextMobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pageMobile = await contextMobile.newPage();
  await pageMobile.goto('http://localhost:5174/', { waitUntil: 'networkidle' });
  await pageMobile.waitForTimeout(1000);
  await pageMobile.screenshot({ path: 'scratch/hero_adjusted_mobile.png' });
  await contextMobile.close();

  // Copy to artifacts
  fs.copyFileSync('scratch/hero_adjusted_1440.png', 'C:/Users/AJITH/.gemini/antigravity/brain/84388cd2-20ea-4a17-ab2e-15ba39ba1471/hero_adjusted_1440.png');
  fs.copyFileSync('scratch/hero_adjusted_1366.png', 'C:/Users/AJITH/.gemini/antigravity/brain/84388cd2-20ea-4a17-ab2e-15ba39ba1471/hero_adjusted_1366.png');
  fs.copyFileSync('scratch/hero_adjusted_mobile.png', 'C:/Users/AJITH/.gemini/antigravity/brain/84388cd2-20ea-4a17-ab2e-15ba39ba1471/hero_adjusted_mobile.png');

  console.log('Hero screenshots taken and copied successfully!');
  await browser.close();
})();
