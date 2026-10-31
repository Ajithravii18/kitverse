const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
  const page = await context.newPage();
  
  await page.goto('http://localhost:5174/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 1. Quality Grades
  await page.evaluate(() => {
    const el = document.getElementById('quality-grades');
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: y, behavior: 'instant' });
    }
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/clean_quality_grades.png' });

  // 2. Reviews & Footer
  await page.evaluate(() => {
    const el = document.getElementById('reviews');
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: y, behavior: 'instant' });
    }
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/clean_reviews_footer.png' });

  // 3. Featured Kits
  await page.evaluate(() => {
    const el = document.getElementById('featured-kits');
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: y, behavior: 'instant' });
    }
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/clean_featured_kits.png' });

  // Copy to artifacts
  fs.copyFileSync('scratch/clean_quality_grades.png', 'C:/Users/AJITH/.gemini/antigravity/brain/84388cd2-20ea-4a17-ab2e-15ba39ba1471/clean_quality_grades.png');
  fs.copyFileSync('scratch/clean_reviews_footer.png', 'C:/Users/AJITH/.gemini/antigravity/brain/84388cd2-20ea-4a17-ab2e-15ba39ba1471/clean_reviews_footer.png');
  fs.copyFileSync('scratch/clean_featured_kits.png', 'C:/Users/AJITH/.gemini/antigravity/brain/84388cd2-20ea-4a17-ab2e-15ba39ba1471/clean_featured_kits.png');

  console.log('Screenshots taken and copied successfully!');
  await browser.close();
})();

