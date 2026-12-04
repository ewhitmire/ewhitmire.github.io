#!/usr/bin/env node
// Render cv/cv.html to PDF with headless Chromium (Playwright).
//
//   npm run build           final build: TODO notes hidden -> pdfs/whitmire_cv_web.pdf
//   npm run build:draft     draft build: TODO notes highlighted in yellow
//   node build.js --out x.pdf [--draft]
//
// Run `npm ci && npm run setup` in cv/ once first. See cv/README.md.

const path = require('path');

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch (e) {
  console.error('Playwright is not installed. From the cv/ directory run:\n  npm ci && npm run setup');
  process.exit(1);
}

const args = process.argv.slice(2);
const draft = args.includes('--draft');
const outIdx = args.indexOf('--out');
const root = path.resolve(__dirname, '..');
const out = outIdx >= 0 ? path.resolve(args[outIdx + 1]) : path.join(root, 'pdfs', 'whitmire_cv_web.pdf');
const src = path.join(__dirname, 'cv.html');

const updated = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

// Running footer, drawn in the page's bottom margin with CSS margin boxes so it
// uses the same bundled font as the body (Chromium's footerTemplate can't load it).
const footerStyle = 'font-family: "CV Lato", sans-serif; font-size: 7.5pt; color: #8a909a; letter-spacing: 0.01em;';
const footerCss = `
  @page {
    @bottom-left  { content: "Eric Whitmire · Curriculum Vitae · Updated ${updated}${draft ? ' · DRAFT' : ''}"; ${footerStyle} }
    @bottom-right { content: "Page " counter(page) " of " counter(pages); ${footerStyle} }
  }`;

(async () => {
  let browser;
  try {
    browser = await chromium.launch();
  } catch (e) {
    console.error(e.message.split('\n')[0]);
    console.error('\nChromium for Playwright is missing. From the cv/ directory run:\n  npm run setup');
    process.exit(1);
  }
  const page = await browser.newPage();
  await page.goto('file://' + src, { waitUntil: 'load' });
  if (draft) await page.evaluate(() => document.documentElement.classList.add('draft'));
  await page.addStyleTag({ content: footerCss });

  // Fail rather than silently falling back to a system font.
  const fontsOk = await page.evaluate(async () => {
    await document.fonts.ready;
    const faces = [...document.fonts].filter(f => f.family.replace(/"/g, '') === 'CV Lato');
    await Promise.all(faces.map(f => f.load().catch(() => {})));
    return faces.length > 0 && faces.every(f => f.status === 'loaded');
  });
  if (!fontsOk) {
    console.error('Bundled fonts in cv/fonts/ failed to load.');
    await browser.close();
    process.exit(1);
  }

  const todos = await page.$$eval('.todo', els => els.map(e => e.textContent.trim().replace(/\s+/g, ' ')));

  await page.pdf({
    path: out,
    format: 'Letter',
    printBackground: true,
    preferCSSPageSize: true,
  });
  await browser.close();

  console.log(`Wrote ${path.relative(process.cwd(), out)} (${draft ? 'draft' : 'final'})`);
  if (todos.length) {
    console.log(`\n${todos.length} TODO note(s) in cv.html (${draft ? 'shown' : 'hidden'} in this build):`);
    todos.forEach(t => console.log('  - ' + t));
  }
})().catch(err => { console.error(err); process.exit(1); });
