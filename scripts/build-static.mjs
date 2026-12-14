import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import matter from 'gray-matter';
import { marked, Renderer } from 'marked';
import { PROJECT_DETAIL_IDS, PROJECTS_BY_ID } from '../data/projects.mjs';
import {
  escapeHtml,
  OG_IMAGE,
  OG_IMAGE_ALT,
  renderFeaturedApplicationsGrid,
  renderProjectDetailMain,
  renderProjectsDirectory,
  renderSelectedToolsList,
  renderSiteFooter,
  renderSiteHeader,
  replaceSlot,
  SITE_ORIGIN,
} from './site-partials.mjs';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'dist');
const syncMode = process.argv.includes('--sync');
const currentYear = new Date().getFullYear();

const staticAssetPaths = [
  'css',
  'js',
  'assets',
  'favicon.ico',
  'apple-touch-icon.png',
  'robots.txt',
];

const htmlPages = [
  { path: 'index.html', activePage: 'home' },
  { path: 'projects/index.html', activePage: 'projects' },
  { path: 'about/index.html', activePage: 'about' },
  { path: 'contact/index.html', activePage: 'contact' },
  { path: 'creative/index.html', activePage: 'creative' },
];

function assertSafeUrl(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }
  return parsed.href;
}

function parsePostDate(value) {
  if (!value) return 0;
  if (value instanceof Date) {
    return value.getTime();
  }
  const text = String(value).trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (match) {
    const [, year, month, day] = match;
    return Date.UTC(Number(year), Number(month) - 1, Number(day));
  }
  const parsed = Date.parse(text);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function formatDisplayDate(value) {
  const ts = parsePostDate(value);
  if (!ts) return '';
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(ts));
}

function formatRssDate(value) {
  const ts = parsePostDate(value);
  if (!ts) return new Date().toUTCString();
  return new Date(ts).toUTCString();
}

function transformPageHtml(rawHtml, activePage, year) {
  let html = rawHtml;
  html = replaceSlot(html, 'header', renderSiteHeader(activePage));
  html = replaceSlot(html, 'footer', renderSiteFooter(year));
  html = replaceSlot(html, 'featured-apps', renderFeaturedApplicationsGrid());
  html = replaceSlot(html, 'selected-tools', renderSelectedToolsList());
  html = replaceSlot(html, 'projects-directory', renderProjectsDirectory());
  const analytics = renderCloudflareAnalytics();
  if (analytics && !html.includes('static.cloudflareinsights.com')) {
    html = html.replace('</head>', `${analytics}\n</head>`);
  }
  return html;
}

// Cloudflare Web Analytics site token for www.andrewtryder.com.
// Leave empty to omit the beacon entirely (no broken script is emitted).
// Set this to the site token from Cloudflare Web Analytics to enable it.
const CLOUDFLARE_WEB_ANALYTICS_TOKEN = '';

function renderCloudflareAnalytics() {
  const token = CLOUDFLARE_WEB_ANALYTICS_TOKEN.trim();
  if (!/^[A-Za-z0-9]+$/.test(token)) return '';
  return `\n  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${token}"}'></script>`;
}

function headMeta({
  title,
  description,
  canonical,
  ogType = 'website',
  ogImage = OG_IMAGE,
  ogImageAlt = OG_IMAGE_ALT,
}) {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  const safeCanonical = escapeHtml(canonical);
  const safeOgImage = escapeHtml(ogImage);
  const safeOgImageAlt = escapeHtml(ogImageAlt);

  return `
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDescription}">
  <link rel="canonical" href="${safeCanonical}">
  <link rel="alternate" type="application/rss+xml" title="Andrew Ryder — Technical Notes &amp; Articles" href="/blog/feed.xml">

  <!-- Favicon -->
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/brand/atr-favicon.svg" type="image/svg+xml">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/images/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/assets/images/favicon-16x16.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">

  <!-- Open Graph -->
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="${safeDescription}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:url" content="${safeCanonical}">
  <meta property="og:site_name" content="Andrew Ryder">
  <meta property="og:image" content="${safeOgImage}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${safeOgImageAlt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${safeTitle}">
  <meta name="twitter:description" content="${safeDescription}">
  <meta name="twitter:image" content="${safeOgImage}">
  <meta name="twitter:image:alt" content="${safeOgImageAlt}">

  <!-- Typography -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap" rel="stylesheet">

  <link rel="stylesheet" href="/css/style.css">`;
}

function pageShell({ title, description, canonical, ogType, ogImage, ogImageAlt, activePage, mainContent }) {
  return `<!doctype html>
<html lang="en">
<head>${headMeta({ title, description, canonical, ogType, ogImage, ogImageAlt })}
${renderCloudflareAnalytics()}
</head>
<body>
  <a href="#main-content" class="skip-link">Skip to main content</a>

  ${renderSiteHeader(activePage)}

  <main id="main-content">
${mainContent}
  </main>

  ${renderSiteFooter(currentYear)}

  <script src="/js/main.js"></script>
</body>
</html>
`;
}

// Bare URLs in Markdown are auto-linked by marked's built-in GFM support.
// External links open in a new tab, matching the rest of the site's
// `target="_blank" rel="noopener"` convention. Relative, mailto:, and
// same-site links are left unchanged.
class BlogRenderer extends Renderer {
  link(token) {
    const html = super.link(token);
    const href = token.href ?? '';
    const isExternal =
      /^https?:\/\//i.test(href) && !href.startsWith(`${SITE_ORIGIN}/`) && href !== SITE_ORIGIN;
    return isExternal ? html.replace(/^<a /, '<a target="_blank" rel="noopener" ') : html;
  }
}

function renderMarkdown(content) {
  return marked.parse(content, { gfm: true, renderer: new BlogRenderer() });
}

async function loadBlogPosts() {
  const blogDir = resolve(root, 'blog');
  let entries;
  try {
    entries = await readdir(blogDir);
  } catch {
    return [];
  }

  const posts = [];
  for (const file of entries.filter((name) => name.endsWith('.md'))) {
    const raw = await readFile(resolve(blogDir, file), 'utf8');
    const { data, content } = matter(raw);
    if (data.draft === true) continue;

    const slug = basename(file, '.md');
    const title = data.title ? String(data.title) : slug;
    const summary = data.summary ? String(data.summary) : '';
    const date = data.date;
    const updated = data.updated;
    let project = null;
    if (data.project && typeof data.project === 'object') {
      const name = data.project.name ? String(data.project.name) : '';
      const url = data.project.url ? assertSafeUrl(String(data.project.url)) : null;
      if (name && url) {
        project = { name, url };
      }
    }

    posts.push({
      slug,
      title,
      summary,
      date,
      updated,
      project,
      htmlBody: renderMarkdown(content).replaceAll('<pre><code', '<pre tabindex="0"><code'),
      sortKey: parsePostDate(date),
    });
  }

  posts.sort((a, b) => b.sortKey - a.sortKey);
  return posts;
}

// Blog index pagination: number of posts shown per index page.
const BLOG_POSTS_PER_PAGE = 10;

function blogIndexPagePath(pageNumber) {
  return pageNumber === 1 ? '/blog/' : `/blog/page/${pageNumber}/`;
}

function renderBlogPagination(pageNumber, totalPages) {
  if (totalPages <= 1) return '';

  const newer = pageNumber > 1
    ? `<a class="blog-pagination-link blog-pagination-link--newer" href="${blogIndexPagePath(pageNumber - 1)}" rel="prev">&larr; Newer posts</a>`
    : '<span class="blog-post-nav-spacer" aria-hidden="true"></span>';
  const older = pageNumber < totalPages
    ? `<a class="blog-pagination-link blog-pagination-link--older" href="${blogIndexPagePath(pageNumber + 1)}" rel="next">Older posts &rarr;</a>`
    : '<span class="blog-post-nav-spacer" aria-hidden="true"></span>';

  return `
        <nav class="blog-pagination" aria-label="Blog pages">
          ${newer}
          <span class="blog-pagination-status">Page ${pageNumber} of ${totalPages}</span>
          ${older}
        </nav>`;
}

function renderBlogIndex(posts, pageNumber = 1) {
  const totalPages = Math.max(1, Math.ceil(posts.length / BLOG_POSTS_PER_PAGE));
  const pagePosts = posts.slice((pageNumber - 1) * BLOG_POSTS_PER_PAGE, pageNumber * BLOG_POSTS_PER_PAGE);

  const entries = pagePosts
    .map((post) => {
      const projectLabel = post.project
        ? `<span class="blog-entry-project">${escapeHtml(post.project.name)}</span>`
        : '';
      return `
        <article class="blog-entry">
          <time class="blog-entry-date" datetime="${escapeHtml(String(post.date))}">${escapeHtml(formatDisplayDate(post.date))}</time>
          <h2 class="blog-entry-title">
            <a href="/blog/${escapeHtml(post.slug)}/">${escapeHtml(post.title)}</a>
          </h2>
          ${projectLabel}
          <p class="blog-entry-summary">${escapeHtml(post.summary)}</p>
        </article>`;
    })
    .join('\n');

  const mainContent = `
    <section class="blog-index">
      <div class="container">
        <div class="section-header">
          <h1 class="section-title">Notes on building software</h1>
          <p class="section-intro">Writing about the problems behind my projects, how I solve them, and what I learn along the way.</p>
        </div>
        <div class="blog-list">
${entries || '          <p class="muted">No posts yet.</p>'}
        </div>${renderBlogPagination(pageNumber, totalPages)}
      </div>
    </section>`;

  const pageSuffix = pageNumber > 1 ? ` (Page ${pageNumber})` : '';

  return pageShell({
    title: `Notes on Building Software${pageSuffix} — Andrew Ryder`,
    description:
      'Writing about the problems behind my projects, how I solve them, and what I learn along the way.',
    canonical: `${SITE_ORIGIN}${blogIndexPagePath(pageNumber)}`,
    activePage: 'blog',
    mainContent,
  });
}

function renderBlogPost(post, posts, index) {
  const canonical = `${SITE_ORIGIN}/blog/${post.slug}/`;
  const prevPost = posts[index + 1] ?? null;
  const nextPost = posts[index - 1] ?? null;

  const updatedMeta =
    post.updated && String(post.updated) !== String(post.date)
      ? `<span class="blog-post-updated">Updated ${escapeHtml(formatDisplayDate(post.updated))}</span>`
      : '';

  const projectLink = post.project
    ? `<a class="blog-post-project-link" href="${escapeHtml(post.project.url)}" target="_blank" rel="noopener">Visit ${escapeHtml(post.project.name)} &rarr;</a>`
    : '';

  const prevLink = prevPost
    ? `<a class="blog-post-nav-link blog-post-nav-link--prev" href="/blog/${escapeHtml(prevPost.slug)}/">&larr; ${escapeHtml(prevPost.title)}</a>`
    : '<span class="blog-post-nav-spacer" aria-hidden="true"></span>';

  const nextLink = nextPost
    ? `<a class="blog-post-nav-link blog-post-nav-link--next" href="/blog/${escapeHtml(nextPost.slug)}/">${escapeHtml(nextPost.title)} &rarr;</a>`
    : '<span class="blog-post-nav-spacer" aria-hidden="true"></span>';

  const mainContent = `
    <article class="blog-post">
      <div class="container">
        <header class="blog-post-header">
          <p class="blog-post-back">
            <a href="/blog/">&larr; Back to blog</a>
          </p>
          <time class="blog-post-date" datetime="${escapeHtml(String(post.date))}">${escapeHtml(formatDisplayDate(post.date))}</time>
          ${updatedMeta}
          <h1 class="blog-post-title">${escapeHtml(post.title)}</h1>
          ${projectLink}
        </header>
        <div class="prose">
          ${post.htmlBody}
        </div>
        <footer class="blog-post-footer">
          <nav class="blog-post-nav" aria-label="Adjacent posts">
            ${prevLink}
            ${nextLink}
          </nav>
        </footer>
      </div>
    </article>`;

  return pageShell({
    title: `${post.title} — Andrew Ryder`,
    description: post.summary || post.title,
    canonical,
    ogType: 'article',
    activePage: 'blog',
    mainContent,
  });
}

function renderBlogFeed(posts) {
  const items = posts
    .map((post) => {
      const link = `${SITE_ORIGIN}/blog/${post.slug}/`;
      return `
    <item>
      <title>${escapeHtml(post.title)}</title>
      <link>${escapeHtml(link)}</link>
      <guid isPermaLink="true">${escapeHtml(link)}</guid>
      <pubDate>${formatRssDate(post.date)}</pubDate>
      <description>${escapeHtml(post.summary)}</description>
    </item>`;
    })
    .join('');

  const lastBuild = posts.length ? formatRssDate(posts[0].date) : new Date().toUTCString();

  return `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Andrew Ryder — Technical Notes &amp; Articles</title>
    <link>${SITE_ORIGIN}/blog/</link>
    <description>Engineering notes on software, data pipelines, systems, and practical tools.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>${items}
  </channel>
</rss>
`;
}

async function buildPages() {
  for (const page of htmlPages) {
    const srcPath = resolve(root, page.path);
    const destPath = resolve(output, page.path);
    const rawHtml = await readFile(srcPath, 'utf8');
    const rendered = transformPageHtml(rawHtml, page.activePage, currentYear);

    await mkdir(resolve(destPath, '..'), { recursive: true });
    await writeFile(destPath, rendered, 'utf8');

    if (syncMode && rendered !== rawHtml) {
      await writeFile(srcPath, rendered, 'utf8');
    }
  }
}

async function buildProjectPages() {
  let count = 0;
  for (const id of PROJECT_DETAIL_IDS) {
    const project = PROJECTS_BY_ID[id];
    if (!project?.caseStudy) continue;

    const projectDir = resolve(output, 'projects', project.id);
    await mkdir(projectDir, { recursive: true });

    const html = pageShell({
      title: `${project.name} — Project Details — Andrew Ryder`,
      description: project.summary,
      canonical: `${SITE_ORIGIN}/projects/${project.id}/`,
      ogType: 'article',
      activePage: 'projects',
      mainContent: renderProjectDetailMain(project),
    });

    await writeFile(resolve(projectDir, 'index.html'), html, 'utf8');
    count += 1;
  }
  console.log(`Generated ${count} project detail page(s) in ${resolve(output, 'projects')}`);
}

async function buildBlog() {
  const posts = await loadBlogPosts();
  const blogOutput = resolve(output, 'blog');
  await mkdir(blogOutput, { recursive: true });

  await writeFile(resolve(blogOutput, 'index.html'), renderBlogIndex(posts, 1), 'utf8');
  await writeFile(resolve(blogOutput, 'feed.xml'), renderBlogFeed(posts), 'utf8');

  const totalPages = Math.ceil(posts.length / BLOG_POSTS_PER_PAGE);
  for (let pageNumber = 2; pageNumber <= totalPages; pageNumber += 1) {
    const pageDir = resolve(blogOutput, 'page', String(pageNumber));
    await mkdir(pageDir, { recursive: true });
    await writeFile(resolve(pageDir, 'index.html'), renderBlogIndex(posts, pageNumber), 'utf8');
  }
  if (totalPages > 1) {
    console.log(`Generated ${totalPages - 1} additional blog index page(s) in ${resolve(blogOutput, 'page')}`);
  }

  for (let index = 0; index < posts.length; index += 1) {
    const post = posts[index];
    const postDir = resolve(blogOutput, post.slug);
    await mkdir(postDir, { recursive: true });
    await writeFile(resolve(postDir, 'index.html'), renderBlogPost(post, posts, index), 'utf8');
  }

  console.log(`Generated ${posts.length} blog post(s) in ${blogOutput}`);
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await Promise.all(
  staticAssetPaths.map((path) => cp(resolve(root, path), resolve(output, path), { recursive: true })),
);

await buildPages();
await buildProjectPages();
await buildBlog();

console.log(`Built static site in ${output}${syncMode ? ' (synced root HTML slots)' : ''}`);
