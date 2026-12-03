# Site Audit: ericwhitmire.com

_Audited 2026-12-03 against `master` @ `46450b5` (the version currently live)._

## How the site works

- **Stack:** Jekyll 3.10 via the `github-pages` gem, built by GitHub Pages from `master`. No Actions workflow, no analytics, no JavaScript framework.
- **Domain:** `CNAME` is `www.ericwhitmire.com`. `http://ericwhitmire.com` and `ewhitmire.github.io` both redirect to `https://www.ericwhitmire.com/`.
- **Structure:** a single page (`index.html`) with Hero/About, Publications and Contact sections. Publications come from the `_publications/` collection (16 entries, 2013–2019), sorted by date and grouped by year. Author IDs resolve through `_data/members.yml`.
- **Styling:** custom SCSS in `_sass/`, with a system font stack and no Bootstrap.
- **History:** 51 commits since 2016. The last two big changes were a Bootstrap 5 upgrade and a full redesign (PR #2, merged 2026-03-08).
- **Local build:** builds cleanly in about 1 second. If you see `Invalid US-ASCII character`, set `LANG=C.UTF-8`; it's a locale issue, not a site bug.

## Priority 1: Content is out of date or wrong

| # | Issue | Detail |
|---|---|---|
| 1 | **CV is about 8 years old** | `pdfs/whitmire_cv_web.pdf` was last updated 2019-01-04. It says "PhD student… seeking full-time opportunities after graduation in June 2019" and lists the old UW email and mailing address. It's linked from the nav bar and the Contact section, so it's one of the most-clicked things on the site. |
| 2 | **No publications after 2019 on the live site** | The bio is about Meta wearables and robotics work, but the newest paper listed is AuraRing. Papers from 2020–2025 (picoRing, SoundScroll, OptiRing, Electroring, Rotowrist, Contextra, Optical Gaze) are missing. |
| 3 | **Unmerged `new-publications` branch** (2026-03-07) | Adds the 7 papers above, PDFs and thumbnails, and an ORCID → Semantic Scholar discovery tool (`scripts/`, `pixi.toml`, `.claude/commands/update-pubs.md`). It needs cleanup before merging (see below). |
| 4 | **Broken "Video" links** | Four 2013–2014 papers (acoustic, soliband, fenceless, kinect_biobot) have `video: ''`. In Liquid an empty string counts as true, so each shows a "Video" link with `href=""` that just reloads the page. |
| 5 | AuraRing listed under the wrong year | It's dated `2019-12-01` but the venue says IMWUT **2020**, so it appears under 2019. |
| 6 | IDCam has no PDF or video | It's the only publication with no links at all. |
| 7 | Venue names are inconsistent | HyperCam shows `UbiComp '15` while every other entry uses the full name. Some IMWUT and EMBC strings are worded differently from each other. |

### Problems in the `new-publications` branch

- **The abstracts in `picoring.md` and `soundscroll.md` are not the real abstracts.** They're generic paraphrases, probably AI-generated, and don't match the papers. For example, the real SoundScroll abstract opens "Smartwatches have firmly established themselves…". The `bibtex` blocks are hand-written too, not the ACM versions; picoRing's DOI, for instance, is `10.1145/3654777.3676365`. These fields aren't shown on the site today, but they shouldn't be committed as if they were accurate.
- `contextra.md` lists "**Romain** Boldu". Every other paper has **Roger** Boldu. Contextra's first author ("Nicholas DeVrio") also needs checking against the paper.
- Four entries are stubs with only title, authors, venue and date: contextra, electroring, optical_gaze and rotowrist. `electroring.pdf` and `rotowrist.pdf` are included in the branch but nothing links to them.
- `rotowrist.pdf` is **40 MB**. Compress it or link to the ACM DL / arXiv instead.
- The branch also has `pixi.toml`, `pixi.lock` and `scripts/`, which Jekyll would publish unless they're added to `exclude:`.

## Priority 2: Domain, SEO and hosting

| # | Issue | Detail |
|---|---|---|
| 8 | **`https://ericwhitmire.com` (no www) fails with a certificate error** | The apex DNS A records point to `192.30.252.153` and `.154`, GitHub's **old** Pages IPs, retired in 2018. Because of that, GitHub can't issue a certificate for the apex domain. **Fix (at the DNS registrar):** replace them with `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`. `www` is already set up correctly. |
| 9 | **Canonical and `og:url` point to that broken URL** | `_config.yml` has `url: https://ericwhitmire.com`, so search engines and link previews get the address that fails. Change it to `https://www.ericwhitmire.com`. |
| 10 | Internal files are published | `CHANGELOG.md` is publicly served at `/CHANGELOG.html` and `/CHANGELOG.md`. Add it (and later `AUDIT.md`, `scripts/` and the pixi files) to `exclude:`. |
| 11 | An unused theme stylesheet is published | No `theme:` is set, so GitHub Pages adds the default Primer theme's `/assets/css/style.css`. Harmless, but adding `theme: null` or similar would stop it. |
| 12 | Missing basics | No favicon, `og:image`, Twitter card, `robots.txt`, `sitemap.xml`, custom 404 page or Person structured data. `jekyll-sitemap` and `jekyll-seo-tag` are both available on GitHub Pages. |

## Priority 3: Bugs and performance

| # | Issue | Detail |
|---|---|---|
| 13 | Empty band above the mobile nav | The scroll-revealed nav title is hidden with `opacity: 0` but still takes up space in the stacked mobile layout (`_sass/_nav.scss`). |
| 14 | Oversized images | `images/pubs/auraRing_thumb.jpg` is 934 KB but displayed at 140×95. Unused files: `images/ericwhitmire.jpg` (720 KB), `images/pubs/capharvester.png` (1 MB), `images/pubs/idcam.png` (644 KB). The portrait is stored twice (`/ewhitmire.jpg` and `/images/ewhitmire.jpg`, identical); only the second is used. |
| 15 | Large PDFs | `pupilscreen.pdf` is 22 MB and `auraring.pdf` is 17 MB. The built site totals about 90 MB, which is fine under GitHub Pages' 1 GB limit but slow for visitors. |

## Priority 4: Maintainability

| # | Issue | Detail |
|---|---|---|
| 16 | **The README is inaccurate** | It says older years collapse by default (not implemented) and that the About section is at "lines 93-101" (About is now inside the hero). The CHANGELOG says thumbnails were removed, but they're still displayed. |
| 17 | Unused CSS | `.pub-collapsed-*`, `.hero-bullets`, `.about`, `.section` and `.site-container` are never used. |
| 18 | `_data/members.yml` is copied from the old lab roster | About 70 entries, of which only about 15 are used. Every `image:` path is missing, `badshah` appears twice, and affiliations and Eric's own email (`emwhit@cs.washington.edu`) are years out of date. |
| 19 | Old fields in publication front matter | `bibtex`, `citation`, `abstract`, `image` (all 9 paths missing), `caption`, `video_embed`, `press`, `group` and `redirect_from` are never rendered, and `jekyll-redirect-from` isn't enabled. There are two front-matter styles: list-style authors with timestamps vs. inline `[a, b]`. |
| 20 | Authors written two ways | Some papers use member IDs and others use plain-text names, e.g. "Scott Saponas" (citation says "T. Scott Saponas") and "Megan A Banks" (also in `members.yml` as `banks`). |
| 21 | Ruby version mismatch | `.ruby-version` says 3.2.6. Doesn't matter for GitHub's build, only local setup. |
| 22 | No automated checks | No CI to catch a broken build, broken links or empty fields before they go live. |

## Things that are fine

- The live site matches `master` and has no console errors or failed requests.
- No horizontal overflow on mobile, and every image has alt text.
- HTTPS works on `www`, and http→https plus github.io→custom-domain redirects work.
- The SCSS is clean and organised.

## Not checked

- GitHub Pages settings, such as "Enforce HTTPS" (that API is blocked from this environment).
- DNS registrar access.
- Google Scholar or ORCID, to cross-check the full publication list.

## Suggested order of work

1. **Quick fixes in one PR:** `url` → www; exclude `CHANGELOG.md` and similar; fix empty `video:`/`pdf:` values and make the template ignore empty strings; fix the AuraRing date; fix the mobile nav gap; update the README.
2. **DNS (you, at the registrar):** update the apex A records.
3. **Publications:** clean up and merge `new-publications`. Use the real abstracts, fill in the stubs, compress PDFs, and exclude the tooling from the build. Then check against Scholar/ORCID for anything still missing (especially robotics work).
4. **New CV PDF** (needs a source from you).
5. **SEO polish:** `jekyll-seo-tag`, sitemap, favicon, og:image, 404 page.
6. **Housekeeping:** trim `members.yml` and old front-matter fields, delete unused images and CSS, add a CI link/build check.
