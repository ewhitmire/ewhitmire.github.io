#!/usr/bin/env node
// Render cv/cv.html to PDF with headless Chromium (Playwright).
//
//   node cv/build.js            final build: TODO notes hidden -> pdfs/whitmire_cv_web.pdf
//   node cv/build.js --draft    draft build: TODO notes highlighted in yellow
//   node cv/build.js --out x.pdf
//
// Requires Node and Playwright with Chromium:
//   npm install --no-save playwright && npx playwright install chromium

const path = require('path');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const draft = args.includes('--draft');
const outIdx = args.indexOf('--out');
const root = path.resolve(__dirname, '..');
const out = outIdx >= 0 ? path.resolve(args[outIdx + 1]) : path.join(root, 'pdfs', 'whitmire_cv_web.pdf');
const src = path.join(__dirname, 'cv.html');

const updated = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

const footer = `
  <div style="width:100%; font-family: Inter, 'Helvetica Neue', Arial, sans-serif; font-size:7.5pt; color:#777;
              padding:0 0.65in; display:flex; justify-content:space-between;">
    <span>Eric Whitmire · Curriculum Vitae · Updated ${updated}${draft ? ' · DRAFT' : ''}</span>
    <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
  </div>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + src, { waitUntil: 'load' });
  if (draft) await page.evaluate(() => document.documentElement.classList.add('draft'));

  const todos = await page.$$eval('.todo', els => els.map(e => e.textContent.trim().replace(/\s+/g, ' ')));

  await page.pdf({
    path: out,
    format: 'Letter',
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: footer,
  });
  await browser.close();

  console.log(`Wrote ${path.relative(process.cwd(), out)} (${draft ? 'draft' : 'final'})`);
  if (todos.length) {
    console.log(`\n${todos.length} TODO note(s) in cv.html (${draft ? 'shown' : 'hidden'} in this build):`);
    todos.forEach(t => console.log('  - ' + t));
  }
})().catch(err => { console.error(err); process.exit(1); });
