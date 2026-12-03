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
`package-lock.json`, and the font (Inter) is bundled in `fonts/`, so the output
doesn't depend on what's installed locally. If the bundled fonts fail to load,
the build exits with an error instead of quietly falling back to a system font.

## Editing

- Plain HTML; edit entries in place. Dates go in `.when`, content in `.what`
  (or the `.pub` blocks for publications).
- Wrap your own name in author lists in `<b class="me">Eric Whitmire</b>`.
- Publication numbers run chronologically. Cross-references like `[C12]` in
  Honors only cite C1–C12; grep for `[C` before renumbering earlier papers.
- Notes to self go in an element with `class="todo"` and start with
  `TODO(Eric):`. They are hidden in final builds. `grep -n "TODO(Eric)" cv/cv.html`
  lists them.
- The bundled fonts cover Latin (including accented letters such as "ş") and
  common punctuation. A character outside that range renders in a fallback
  font. See `fonts/OFL.txt` for the license and how the files were made.

## Files

| File | Purpose |
| --- | --- |
| `cv.html` | CV content and styles |
| `build.js` | Renders `cv.html` to PDF |
| `package.json`, `package-lock.json` | Pin Playwright (the repo `.gitignore` excludes `package.json` everywhere except here) |
| `fonts/` | Inter 400/400 italic/500/600 as WOFF2 subsets, SIL OFL 1.1 |
