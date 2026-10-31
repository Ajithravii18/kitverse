import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  
  await page.goto('http://localhost:5174/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Capture Hero section to verify it remained 100% untouched
  const hero = page.locator('section[data-purpose="hero-editorial"]');
  await hero.screenshot({ path: 'scratch/verified_hero_check.png' });

  // Scroll to Shop By Category
  const catSection = page.locator('#shop-by-category');
  await catSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await catSection.screenshot({ path: 'scratch/verified_category_section.png' });

  console.log('Screenshots taken successfully!');
  await browser.close();
})();
