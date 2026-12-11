# CLAUDE.md

Notes for Claude Code sessions working on this repository: Eric Whitmire's personal site, served by GitHub Pages at https://www.ericwhitmire.com. This repository is **public**, so keep private context out of it, including notes from conversations with Eric, his contacts and internal Meta details.

## How the site works

- Jekyll 3.10 via the `github-pages` gem. GitHub Pages builds and deploys from `master`.
- The whole site is one page, `index.html`:
  - hero (name, role, intro and bio)
  - publications, from the `_publications/` collection, sorted by date and grouped by year
  - contact
- Author IDs in a publication's `authors:` resolve through `_data/members.yml`. Anything else prints verbatim, e.g. `'Jane Smith'` or `'et al.'`.
- The CV is built from source in `cv/` into `pdfs/whitmire_cv_web.pdf`; see `cv/README.md`. Commit the regenerated PDF together with the source change.
- `url` in `_config.yml` must stay `https://www.ericwhitmire.com`, because it drives the canonical and Open Graph URLs. `description` in `_config.yml` is the search and link-preview text.

## Build and check locally

```bash
export LANG=C.UTF-8   # otherwise Jekyll fails with "Invalid US-ASCII character"
bundle install
bundle exec jekyll build --strict_front_matter
bundle exec htmlproofer ./_site --disable-external
```

CI (`.github/workflows/ci.yml`) runs exactly these two commands on every PR and on pushes to `master`. html-proofer fails on missing files, broken internal links and `http://` links.

## Working rules

- **Changes go through a PR.** Merge only when Eric asks. After a merge, confirm the change is live on www.ericwhitmire.com.
- **Copy (bio, title, intro):** Eric reviews the wording before anything is pushed. Show a local preview (screenshot) first. Don't push copy drafts while he's still iterating, because each push runs CI.
- **Accuracy over completeness.** Every publication field comes from the paper itself (its first page or ACM Reference Format), the DOI record (Crossref) or arXiv. If something can't be verified, leave it out and say so.

## Adding a publication

The front-matter template is in `README.md`. In addition:

- **Never write, paraphrase or invent** abstracts, BibTeX or citations. The site doesn't render them, so don't add them.
- Titles and author order come from the paper. When the ACM DL metadata differs from the PDF (e.g. OptiRing), follow the PDF.
- `date:` sets the order within a year. Use the publication date from Crossref, or the arXiv v1 date for preprints.
- `doi:` takes the bare DOI. Preprints use the arXiv DOI (`10.48550/arXiv.NNNN.NNNNN`) and the venue string `arXiv preprint arXiv:NNNN.NNNNN, YYYY`, with `pdf:` pointing to `https://arxiv.org/pdf/NNNN.NNNNN`.
- Very long author lists (e.g. Tactus): list the equal first authors, then `'et al.'`.
- Use the award wording the venue uses. Haptic Revolver, SpiroCall and HyperCam are "Honorable Mention Award"; Contextra is "Best Paper Award" (MobileHCI 2025).
- **PDFs:** host only open-access or author copies. ACM DL blocks automated downloads, so look for author copies on co-authors' sites instead. Compress large PDFs before committing:
  ```bash
  gs -q -dNOPAUSE -dBATCH -dSAFER -sDEVICE=pdfwrite -dCompatibilityLevel=1.6 \
     -dPDFSETTINGS=/ebook -sOutputFile=pdfs/NAME.pdf INPUT.pdf
  ```
- **Thumbnails:** crop the paper's teaser figure (`pdftoppm` at 300 dpi, then crop), about 420 px wide and under 40 KB, saved as `images/pubs/NAME_thumb.jpg`. They display at 140×95 with `object-fit: cover`, so avoid full-page renders and tiny text.
- `scripts/discover_publications.py` (`pixi run discover-pubs`) and the `/update-pubs` command find new papers from ORCID. ORCID is incomplete, so also check arXiv and Google Scholar.

## Template gotchas

- In Liquid an empty string is truthy. `_includes/publication_item.html` normalizes optional fields with `| default: nil`, so `pdf: ''` renders no link. Keep that pattern for any new optional field.
- A custom `exclude:` in `_config.yml` replaces Jekyll's defaults. Add any new tooling directory to it, and keep `vendor` in it, or CI tries to render installed gems.
- Ruby: CI uses 3.3; `.ruby-version` (3.2.6) only matters locally.

## Background

`AUDIT.md` is the original site audit (December 2026), with open items listed under "Suggested order of work": SEO tags, favicon, sitemap, `members.yml` and old front-matter cleanup, and unused images and CSS.
