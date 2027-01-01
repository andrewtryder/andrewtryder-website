# Andrew Ryder

Source for [andrewtryder.com](https://www.andrewtryder.com/). Node 24 builds the site as static HTML with local fonts, CSS and vanilla JavaScript.

## Preview and verify

```sh
npm ci
npm run build
npm run preview:dist
```

Open [localhost:8000](http://localhost:8000). Rebuild after editing. The five source HTML files are content templates, so serve the generated `dist` directory.

```sh
npx playwright install chromium firefox webkit
npm run verify:site
```

For a Chromium-only pass, set `CHROMIUM_PATH` to a local browser executable. The verification script checks links, accessibility, metadata, navigation, theme changes, project search and previews, the photo viewer, and copying the contact address.

## Publish a post

Add `blog/<slug>.md` with YAML frontmatter. Keep the filename stable to preserve the public URL. A draft can start like this.

```yaml
---
title: "A new post"
date: 2027-01-08
summary: "A short summary for search and RSS."
topic: "Home automation"
draft: true
---
```

Remove `draft: true` to publish. An optional `publishOn` date (UTC) holds the post until the first build on or after that date. A date alone does not trigger a build or deployment.

- `blurb` supplies shorter text for the blog listings. It defaults to the summary.
- `featured: true` pins a post to the first page. The newest flagged post wins. With no flag the newest post leads.
- `projectId` connects a post to a project in the catalog. An optional `project: { name, url }` still works for external projects.
- `updated` adds an edit date. Level two headings populate the article navigation.

The homepage always shows the three most recent published posts. The blog lists ten per page, counting the featured post once. The searchable archive at `/blog/archive/` and RSS feed at `/blog/feed.xml` cover every published post.

## Maintain the site

- Edit the page templates in `index.html`, `about/`, `projects/`, `creative/` and `contact/`. The builder fills named HTML comments such as `<!-- latest -->`.
- Edit the project catalog, directory groups, integration entries and homepage selections in `data/projects.mjs`. Include each project ID in one directory group.
- Edit photos and captions in `data/photography.mjs`. Keep the gallery IDs stable for shared links. Add JPEG and WebP variants under `assets/images/photography/` following the existing file naming and widths.
- Shared components live in `scripts/site-partials.mjs`. The build script generates articles, archive pages, the RSS feed and project detail pages. The page illustrations in `assets/artwork/` inherit the theme colors.

## Deployment

The existing GitHub Actions workflow creates Azure Static Web Apps previews for pull requests from this repository. Pushes to `main` deploy production. The workflow generates the sitemap and updates CSP hashes after the build.
