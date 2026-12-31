# Andrew Ryder — Personal Website

Personal website for **Andrew Ryder**, technologist and builder.
Production URL: [https://www.andrewtryder.com](https://www.andrewtryder.com/)
Hosting: Azure Static Web Apps (Free)

---

## Design Direction: Minimal Practical Workshop

A typography-first, restrained editorial aesthetic communicating hands-on engineering capability, systems problem-solving, and personal craft:

- **Color Palette**:
  - Background: Warm off-white (`#F5F3ED`)
  - Primary text: Dark ink (`#202A28`)
  - Primary accent: Deep evergreen (`#365B50`)
  - Secondary accent: Muted terracotta (`#A44F31`)
  - Borders: Subdued gray-green (`#D8DCD5`)
- **Typography**:
  - Headings: `Newsreader` (editorial serif)
  - Body: `IBM Plex Sans` (readable sans-serif)
  - Technical labels: `IBM Plex Mono` (monospace)
- **Ethos**: Whitespace and typographic hierarchy rather than decorative badges, stock imagery, or heavy framework dependencies.

---

## Architecture & Directory Structure

```text
andrewtryder-website/
├── index.html                  # Homepage (editorial intro, selected work, experience, contact)
├── projects/
│   └── index.html              # Projects, featured apps, open-source tools, HACS index (#home-assistant)
├── about/
│   └── index.html              # Technical experience & background
├── creative/
│   └── index.html              # Photography portfolio
├── contact/
│   └── index.html              # Direct communication channels
├── blog/
│   └── *.md                    # Blog posts (Markdown + YAML frontmatter; built to dist/blog/)
├── css/
│   └── style.css               # Design tokens, typography, responsive layout, dialog styles
├── js/
│   └── main.js                 # Native <dialog> modal controller with focus restoration
├── scripts/build-static.mjs    # Static copy builder + Markdown blog renderer
├── netlify.toml                # Legacy Netlify configuration
└── package.json                # Project metadata and local preview scripts
```

---

## Local Development

The site is authored as semantic HTML, vanilla CSS, and minimal vanilla JavaScript. Azure Static Web Apps serves a generated `dist/` directory so repository files and development dependencies are never published.

### 1. Install and run locally

```bash
npm install
npm start
```

Then visit [http://localhost:8000](http://localhost:8000). This serves the source files for quick iteration; run `node scripts/build-static.mjs --sync` to update the shared content in the root HTML files.

To preview the full generated site, including blog posts and project pages, use the build and preview commands below.

While the legacy `netlify.toml` remains, you can optionally run `netlify dev` (`npm run dev`), which normally serves the site at `http://localhost:8888`.

### 2. Build and test the deployable output

```bash
npm run build
npm run preview:dist
```

Then visit [http://localhost:8000](http://localhost:8000). The generated `dist/` directory contains the site pages, blog output under `dist/blog/` (index, per-post HTML, and `feed.xml`), and shared CSS and JavaScript assets. Stop any other server on port 8000 first, and rerun `npm run build` after making changes.

For the local cross-browser release checks, install Playwright's browsers once, then run the build and verification script:

```bash
npx playwright install chromium firefox webkit
npm run build
npm run verify:site
```

The script runs against a temporary local server and checks the generated pages at mobile, tablet, and desktop sizes, sharing metadata, responsive image descriptors, keyboard interactions, lightbox behavior, internal links, text enlargement, and automated accessibility rules. It does not deploy the site or save browser screenshots.

---

## Features & Accessibility

- **Native `<dialog>` Modals**: Deep-dive modals for PoaIndex and NH Fuel Watch use native HTML `<dialog>` with Escape-to-close, backdrop dismissal, and focus restoration to the opening link.
- **Progressive Enhancement**: All primary application links work directly without JavaScript enabled.
- **Keyboard Navigation**: Includes standard `:focus-visible` styling and a hidden skip-link for screen readers and keyboard users.
- **Reduced Motion**: Respects `prefers-reduced-motion: reduce` by disabling smooth scrolling and transitions.
- **SEO & Meta**: Proper canonical URLs, Open Graph metadata, semantic HTML5 section landmarks, and descriptive headers.

---

## Hosting & deployment

- **Hosting:** Azure Static Web Apps (Free) app `swa-andrewtryder` in resource group `rg-ryder-websites` (East US 2). Default hostname: `polite-pond-042e1bc0f.8.azurestaticapps.net`.
- **Deployment:** [.github/workflows/azure-static-web-apps.yml](.github/workflows/azure-static-web-apps.yml) deploys automatically on every push to `main`, using the GitHub Actions secret `AZURE_STATIC_WEB_APPS_API_TOKEN`. The workflow runs `npm run build`, copies `staticwebapp.config.json` into `dist/`, generates the sitemap, and publishes `dist/`.
- **Security headers:** The deployment workflow automatically updates Content-Security-Policy hashes for inline scripts and styles using [scripts/update-csp-hashes.mjs](scripts/update-csp-hashes.mjs). Run `npm run build` and `npm run csp:update` to update `staticwebapp.config.json` locally.
- **DNS and redirects:** Cloudflare manages DNS, with proxied (orange-cloud) CNAME records pointing to the `azurestaticapps.net` hostname. Cloudflare Redirect Rules redirect `andrewtryder.com` to the canonical address **https://www.andrewtryder.com/** and redirect andrewryder.net, andrewryder.org, and mrcoffee.org to the same site.
- **Analytics:** Cloudflare Web Analytics is enabled in automatic mode.
- The `redesign` branch is pushed to GitHub and remains separate from the production `main` branch. Merging to `main` is a deliberate production-release step.
- Do not deploy, merge, or push changes without explicit approval.
- The former Netlify site has been deleted. `netlify.toml` remains only as legacy configuration for optional local development.

## Content maintenance

Shared navigation, footer, project cards, Home Assistant integrations, and project detail pages are sourced from `data/projects.mjs` and `scripts/site-partials.mjs`. During `npm run build`, `scripts/build-static.mjs` injects these slots into `dist/`, generates per-project detail pages under `dist/projects/<id>/`, and renders blog pages from `blog/*.md`. To sync the generated slots back into the root HTML files for `npm run start`, run `node scripts/build-static.mjs --sync`.

Home Assistant integrations live at `/projects/#home-assistant`. Legacy `/home-assistant` URLs redirect with `301` via `staticwebapp.config.json` on Azure.
