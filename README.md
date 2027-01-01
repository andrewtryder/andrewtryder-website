# Andrew Ryder

Source for my personal website at [andrewtryder.com](https://www.andrewtryder.com/).

It's a simple static site built with plain HTML, CSS, a little vanilla JavaScript, and a small Node.js build script (Node 24). No frontend frameworks.

## What's where

- `index.html`, `about/`, `projects/`, `creative/`, `contact/`: site pages
- `blog/*.md`: blog posts (Markdown with YAML frontmatter, rendered to `/blog/` and `/blog/feed.xml`)
- `data/projects.mjs`: project catalog and Home Assistant integrations
- `scripts/build-static.mjs`: builds everything into `dist/`
- `css/style.css` and `js/main.js`: styling and interactive dialogs/lightbox

## Local development

```bash
npm install
npm run build
npm run preview:dist
```

Then open [http://localhost:8000](http://localhost:8000). Rerun `npm run build` after changes.

To run the local accessibility and link checks (requires Playwright browsers):

```bash
npm run verify:site
```

## Updating content

- **New blog post:** Add a Markdown file in `blog/` with `title`, `date`, and `summary` frontmatter (plus optional `project: { name, url }`).
- **Projects or shared layout:** Edit `data/projects.mjs` or `scripts/site-partials.mjs`, then run `npm run build`.

## Deployment

Pushing to `main` deploys automatically to Azure Static Web Apps via GitHub Actions (`.github/workflows/azure-static-web-apps.yml`).
