const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
  const page = await context.newPage();
  
  await page.goto('http://localhost:5174/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 1. Scroll to quality-grades
  await page.evaluate(() => {
    const el = document.getElementById('quality-grades');
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: y, behavior: 'instant' });
    }
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/verified_quality_grades.png' });

  // 2. Scroll to reviews
  await page.evaluate(() => {
    const el = document.getElementById('reviews');
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: y, behavior: 'instant' });
    }
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/verified_reviews.png' });

  // 3. Scroll to footer
  await page.evaluate(() => {
    const el = document.querySelector('footer');
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: y, behavior: 'instant' });
    }
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/verified_footer.png' });

  // Copy to artifacts
  fs.copyFileSync('scratch/verified_quality_grades.png', 'C:/Users/AJITH/.gemini/antigravity/brain/84388cd2-20ea-4a17-ab2e-15ba39ba1471/verified_quality_grades.png');
  fs.copyFileSync('scratch/verified_reviews.png', 'C:/Users/AJITH/.gemini/antigravity/brain/84388cd2-20ea-4a17-ab2e-15ba39ba1471/verified_reviews.png');
  fs.copyFileSync('scratch/verified_footer.png', 'C:/Users/AJITH/.gemini/antigravity/brain/84388cd2-20ea-4a17-ab2e-15ba39ba1471/verified_footer.png');

  console.log('Screenshots taken and copied successfully!');
  await browser.close();
})();

