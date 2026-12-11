# ericwhitmire.com

Personal website for Eric Whitmire. Built with Jekyll, deployed via GitHub Pages.

## Local Development

```bash
# Install dependencies (if the build fails with "Invalid US-ASCII character",
# run `export LANG=C.UTF-8` first)
bundle install

# Run local server
bundle exec jekyll serve

# Visit http://localhost:4000
```

## Checks (CI)

Every pull request and push to `master` runs `.github/workflows/ci.yml`, which
builds the site with the same `github-pages` gem GitHub Pages uses and then runs
[html-proofer](https://github.com/gjtorikian/html-proofer) on the output. It
fails on broken builds, missing PDFs/thumbnails, broken internal links, and
`http://` links (use `https://`). External links are not checked.

Run the same checks locally:

```bash
bundle exec jekyll build --strict_front_matter
bundle exec htmlproofer ./_site --disable-external
```

## Updating Content

### Adding a New Publication

1. Create a new markdown file in `_publications/` (e.g., `_publications/my-paper.md`)

2. Use this frontmatter template:

```yaml
---
title: 'Paper Title Here'
authors: [whitmire, coauthor_id, another_id]
conference: Venue Name (e.g., CHI), Year
date: YYYY-MM-DD
pdf: /pdfs/filename.pdf
video: https://youtube.com/watch?v=xxx  # optional
award: Best Paper Award  # optional
doi: 10.1145/xxxxxxx.xxxxxxx  # optional, bare DOI; rendered as a DOI link
thumbnail: /images/pubs/name_thumb.jpg  # optional
---
```

3. For author names:
   - Use IDs from `_data/members.yml` for known collaborators
   - Use full names as strings for one-off coauthors (e.g., `"Jane Smith"`)

4. Add the PDF to the `pdfs/` directory

5. Rebuild the site to see changes

### Finding new publications

`scripts/discover_publications.py` checks Eric's ORCID profile for papers not yet
in `_publications/` (requires [pixi](https://pixi.sh): `pixi run discover-pubs`).
The `/update-pubs` Claude Code command (`.claude/commands/update-pubs.md`) walks
through adding each one. Note that ORCID is incomplete (e.g. it lacks ElectroRing,
RotoWrist, and the ISMAR 2020 gaze paper), so also check Google Scholar.

### Adding a New Collaborator

Edit `_data/members.yml`:

```yaml
- id: newperson
  name: Full Name
  website: https://their-website.com  # optional
  status: alumni
```

Optional fields (`pdf`, `video`, `award`, `thumbnail`, `doi`) can be omitted or left
empty; empty values are not rendered. `thumbnail` is a path like
`/images/pubs/name_thumb.jpg` (shown at 140×95, so keep it small).

### Updating Bio/Copy

- **Hero + bio**: the `<section class="hero">` block at the top of `index.html`
  (name, role, tagline, and the bio paragraphs)
- **Contact info**: Edit `_config.yml` for email, GitHub, LinkedIn, Scholar URL
- **Site description / social preview text**: `description` in `_config.yml`

### Updating CV

The CV is built from `cv/cv.html` into `pdfs/whitmire_cv_web.pdf`; see `cv/README.md`.
Commit the regenerated PDF together with the source change.

## File Structure

```
├── index.html           # Main single-page site
├── _config.yml          # Site configuration
├── _publications/       # Publication markdown files
├── _data/members.yml    # Author name database
├── _includes/           # Reusable HTML components
├── _layouts/            # Page templates
├── _sass/               # SCSS stylesheets
├── css/main.scss        # Main stylesheet (imports partials)
├── images/              # Portrait (images/ewhitmire.jpg) and pubs/ thumbnails
└── pdfs/                # PDF files (CV, papers)
```

## Design Notes

- Typography-first design with system fonts
- Minimal dependencies (no Bootstrap, no jQuery)
- Publications grouped by year (newest first), each with an optional thumbnail
- Mobile-responsive, optimized for desktop reading

## Hosting

- Served by GitHub Pages from `master` at https://www.ericwhitmire.com (see `CNAME`).
- `url` in `_config.yml` must stay the `www` address; it drives canonical and Open Graph URLs.
- Internal docs (`CHANGELOG.md`, `AUDIT.md`, `CLAUDE.md`, this README) are excluded from the build via `exclude:` in `_config.yml`.
