# CV source

`cv.html` is the source for `pdfs/whitmire_cv_web.pdf`, the CV linked from the
site's nav bar and Contact section. `build.js` prints it to PDF with headless
Chromium via Playwright. This directory is excluded from the Jekyll build
(`exclude:` in `_config.yml`).

## Rebuild

```sh
# one-time setup, if Playwright isn't installed
npm install --no-save playwright
npx playwright install chromium

# from the repo root
node cv/build.js            # final: TODO notes hidden, writes pdfs/whitmire_cv_web.pdf
node cv/build.js --draft    # draft: TODO notes highlighted in yellow
node cv/build.js --out /tmp/cv.pdf   # write somewhere else
```

The script lists every remaining TODO note after it builds. Commit the
regenerated PDF together with the `cv.html` change.

## Editing

- Plain HTML; edit entries in place. Dates go in `.when`, content in `.what`
  (or the `.pub` blocks for publications).
- Wrap your own name in author lists in `<b class="me">Eric Whitmire</b>`.
- Publication numbers run chronologically. Cross-references like `[C12]` in
  Honors only cite C1–C12; grep for `[C` before renumbering earlier papers.
- Notes to self go in an element with `class="todo"` and start with
  `TODO(Eric):`. They are hidden in final builds. `grep -n "TODO(Eric)" cv/cv.html`
  lists them.
- The font is Inter if installed locally, falling back to Helvetica Neue / Arial,
  so line breaks can differ slightly between machines. Look over the PDF
  after rebuilding.
