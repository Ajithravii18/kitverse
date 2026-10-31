const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
  const page = await context.newPage();
  
  await page.goto('http://localhost:5174/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Scroll so shop-by-category is nicely centered in view
  await page.evaluate(() => {
    const el = document.getElementById('shop-by-category');
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: y, behavior: 'instant' });
    }
  });
  await page.waitForTimeout(600);

  // 1. Capture initial state (blade 0 active by default)
  await page.screenshot({ path: 'scratch/blade_initial.png' });

  // 2. Hover over blade 2 (First Copy Sets)
  const blades = await page.$$('#shop-by-category .hidden.lg\\:flex > div');
  console.log('Found desktop blades:', blades.length);

  if (blades.length >= 3) {
    await blades[2].hover();
    await page.waitForTimeout(600);
    await page.screenshot({ path: 'scratch/blade_hover_firstcopy.png' });

    // Hover over blade 4 (Match Shorts)
    await blades[4].hover();
    await page.waitForTimeout(600);
    await page.screenshot({ path: 'scratch/blade_hover_shorts.png' });
  }

  // Copy to artifacts
  fs.copyFileSync('scratch/blade_initial.png', 'C:/Users/AJITH/.gemini/antigravity/brain/84388cd2-20ea-4a17-ab2e-15ba39ba1471/blade_initial.png');
  fs.copyFileSync('scratch/blade_hover_shorts.png', 'C:/Users/AJITH/.gemini/antigravity/brain/84388cd2-20ea-4a17-ab2e-15ba39ba1471/blade_hover_shorts.png');

  console.log('Screenshots taken and copied successfully!');
  await browser.close();
})();

