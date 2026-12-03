# CV source

`cv.html` is the source for `pdfs/whitmire_cv_web.pdf`, the CV linked from the
site's nav bar and Contact section. `build.js` prints it to PDF with headless
Chromium via Playwright. This directory is excluded from the Jekyll build
(`exclude:` in `_config.yml`).

## Rebuild

Needs Node 18 or later. From this `cv/` directory:

```sh
npm ci              # one-time: installs the pinned Playwright version
npm run setup       # one-time: downloads the matching Chromium (~150 MB)

npm run build       # final: TODO notes hidden, writes ../pdfs/whitmire_cv_web.pdf
npm run build:draft # draft: TODO notes highlighted in yellow
node build.js --out /tmp/cv.pdf [--draft]   # write somewhere else
```

The build lists every remaining TODO note when it finishes. Commit the
regenerated PDF together with the `cv.html` change.

The build is reproducible across machines: Playwright is pinned in
`package-lock.json`, and the font (Lato 2.015) is bundled in `fonts/`, so the output
doesn't depend on what's installed locally. If the bundled fonts fail to load,
the build exits with an error instead of quietly falling back to a system font.

## Editing

- Plain HTML; edit entries in place. Dates go in `.when`, content in `.what`
  (or the `.pub` blocks for publications).
- Wrap your own name in author lists in `<b class="me">Eric Whitmire</b>`.
- Publications are one list, newest first, numbered oldest = 1. Honors and
  Advising cite them as `[n]`; after adding a paper, renumber and update those.
- Notes to self go in an element with `class="todo"` and start with
  `TODO(Eric):`. They are hidden in final builds. `grep -n "TODO(Eric)" cv/cv.html`
  lists them.
- Typography: Lato regular and bold only, no accent colour (red marks awards).
  The running footer is drawn with CSS `@page` margin boxes in `build.js`, so it
  uses the same bundled font.
- `fonts/` holds unmodified Lato TTFs. Don't subset or convert them: the SIL OFL
  reserves the name "Lato" for unmodified files. See `fonts/OFL.txt`.

## Files

| File | Purpose |
| --- | --- |
| `cv.html` | CV content and styles |
| `build.js` | Renders `cv.html` to PDF |
| `package.json`, `package-lock.json` | Pin Playwright (the repo `.gitignore` excludes `package.json` everywhere except here) |
| `fonts/` | Lato 2.015 Regular and Bold (unmodified), SIL OFL 1.1 |
