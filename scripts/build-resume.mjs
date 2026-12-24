// Rebuilds Bernard-Ong-Yuzhe-Resume.pdf (one A4 page) and its preview from resume.html.
// Usage: npm i -D playwright && npx playwright install chromium && node scripts/build-resume.mjs
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto('file://' + join(root, 'resume.html'), { waitUntil: 'networkidle' });
const pdf = join(root, 'Bernard-Ong-Yuzhe-Resume.pdf');
await page.pdf({ path: pdf, format: 'A4', printBackground: true, preferCSSPageSize: true, scale: 0.86 });
await browser.close();
console.log('Wrote', pdf);
try {
  // Preview image for the Downloads card (needs poppler's pdftoppm).
  execFileSync('pdftoppm', ['-r', '80', '-png', '-singlefile', pdf, join(root, 'img', 'resume-preview')]);
  console.log('Wrote img/resume-preview.png');
} catch { console.log('pdftoppm not found: update img/resume-preview.png by hand'); }
