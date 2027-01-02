import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import matter from 'gray-matter';
import { marked, Renderer } from 'marked';
import { PROJECT_DETAIL_IDS, PROJECTS_BY_ID } from '../data/projects.mjs';
import {
  escapeHtml,
  OG_IMAGE_ALT,
  renderProjectDetailMain,
  renderSiteFooter,
  renderSiteHeader,
  homeSlots,
  gallery,
  artwork,
  mast,
  invitation,
  projectSlots,
  projectPath,
  SITE_ORIGIN,
} from './site-partials.mjs';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'dist');
// Refresh cached scripts, styles and brand assets when their contents change.
const assetUrls = new Map();
function assetUrl(path) {
  if (!assetUrls.has(path)) {
    const bytes = readFileSync(resolve(root, path));
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    assetUrls.set(path, `/${path}?v=${version}`);
  }
  return assetUrls.get(path);
}

const staticAssetPaths = ['css', 'js', 'assets', 'favicon.ico', 'apple-touch-icon.png', 'robots.txt'];

const htmlPages = [
  [
    'home',
    '/',
    'Independent developer in New Hampshire',
    'Andrew Ryder builds software for small organizations, connects existing tools, and automates repetitive work.',
  ],
  [
    'projects',
    '/projects/',
    'Projects',
    'I build software for my corner of New Hampshire, for small organizations, and for the occasional stubborn piece of hardware.',
  ],
  [
    'about',
    '/about/',
    'About',
    'Andrew Ryder is an independent developer in New Hampshire with 25 years of experience in software, technology leadership, and IT operations.',
  ],
  [
    'creative',
    '/creative/',
    'Photography',
    'I’ve spent more than a decade photographing New England. Here are a few favorite places, from the Maine coast to the library in Exeter.',
  ],
  [
    'contact',
    '/contact/',
    'Contact',
    'Email Andrew Ryder about a project, consulting, a full-time role, or a question about his work.',
  ],
];
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'Andrew Ryder',
      url: 'https://www.andrewtryder.com/',
    },
    {
      '@type': 'Person',
      name: 'Andrew Ryder',
      url: 'https://www.andrewtryder.com/',
      jobTitle: 'Independent Developer',
      homeLocation: {
        '@type': 'Place',
        name: 'New Hampshire',
      },
      sameAs: ['https://github.com/andrewtryder', 'https://www.flickr.com/photos/andrewtryder/'],
    },
  ],
};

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
  ogImage = SITE_ORIGIN + assetUrl('assets/images/og-andrew-ryder.jpg'),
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
  <link rel="icon" href="${assetUrl('favicon.ico')}" sizes="any">
  <link rel="icon" href="${assetUrl('assets/brand/atr-favicon.svg')}" type="image/svg+xml">
  <link rel="icon" type="image/png" sizes="32x32" href="${assetUrl('assets/images/favicon-32x32.png')}">
  <link rel="icon" type="image/png" sizes="16x16" href="${assetUrl('assets/images/favicon-16x16.png')}">
  <link rel="apple-touch-icon" sizes="180x180" href="${assetUrl('apple-touch-icon.png')}">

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

  <meta name="theme-color" content="#f8f6ef">
  <script src="${assetUrl('js/main.js')}"></script>
  <link rel="stylesheet" href="${assetUrl('css/style.css')}">`;
}

function pageShell({ title, description, canonical, ogType, activePage, mainContent, script, style }) {
  const name = activePage === 'creative' ? 'photography' : activePage;
  const css = style || { home: 'writing', creative: 'photography' }[activePage] || activePage;
  return `<!doctype html>
<html lang="en" data-page="${name}">
<head>${headMeta({ title, description, canonical, ogType })}
  <link rel="stylesheet" href="${assetUrl('css/' + css + '.css')}">
  ${activePage === 'home' ? '<script type="application/ld+json">' + JSON.stringify(structuredData) + '</script>' : ''}
  ${activePage === 'missing' ? '<meta name="robots" content="noindex">' : ''}
  ${renderCloudflareAnalytics()}
</head>
<body id="top">
  <a class="skip" href="#main-content">Skip to main content</a>
  ${renderSiteHeader(activePage)}
  <main id="main-content">
    ${mainContent}
    ${invitation(activePage)}
  </main>
  ${renderSiteFooter()}
  ${script ? `<script src="${assetUrl('js/' + script + '.js')}"></script>` : ''}
</body></html>
`;
}

// Bare URLs in Markdown are auto-linked by marked's built-in GFM support.
// External links open in a new tab, matching the rest of the site's
// `target="_blank" rel="noopener"` convention. Relative, mailto:, and
// same-site links are left unchanged.
class BlogRenderer extends Renderer {
  code(token) {
    const language = token.lang?.trim().split(/\s+/)[0] || 'Code';
    return `<div class="code-block"><div class="code-bar"><span>${escapeHtml(language)}</span>
      <button type="button" class="copy-code" hidden>Copy code</button><span class="code-feedback" role="status"></span></div>
      ${super.code(token).replace('<pre>', '<pre tabindex="0">')}</div>\n`;
  }

  table(token) {
    return `<div class="table-wrap" role="region" aria-label="Data table" tabindex="0">${super.table(token)}</div>\n`;
  }

  image(token) {
    return super.image(token).replace('<img ', '<img loading="lazy" decoding="async" ');
  }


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
    // A future embargo only lifts when the static site is rebuilt.
    if (data.publishOn) {
      const release = parsePostDate(data.publishOn);
      if (!release) throw new Error('Invalid publishOn date in ' + file);
      if (release > Date.now()) continue;
    }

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

    if (['archive', 'page', 'feed.xml'].includes(slug)) throw Error('Reserved blog slug: ' + slug);
    const toc = [];
    const htmlBody = renderMarkdown(content)
      .replace(/<h2>(.*?)<\/h2>/g, (_, heading) => {
        const id = 'section-' + (toc.length + 1);
        toc.push(`<a href="#${id}">${heading.replace(/<[^>]+>/g, '').replace(/^\d+\.\s+/, '')}</a>`);
        return `<h2 tabindex="-1" id="${id}">${heading}</h2>`;
      })
      .replace(
        /<p>(<img [^>]*>)<\/p>\s*<p><em>(.*?)<\/em><\/p>/g,
        '<figure>$1<figcaption>$2</figcaption></figure>',
      );
    const sortKey = parsePostDate(date);
    const iso = new Date(sortKey).toISOString().slice(0, 10);
    const time = `<time datetime="${iso}">${formatDisplayDate(date)}</time>`;
    const minutes = Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 225));
    posts.push({
      year: iso.slice(0, 4),
      topic: data.topic || 'Other',
      blurb: data.blurb || summary,
      featured: data.featured === true,
      projectId: data.projectId,
      toc: toc.join('\n'),
      htmlBody,
      sortKey,
      time,
      meta: `<div class="meta">${time}<span aria-hidden="true">·</span><span>${minutes} min read</span></div>`,

      slug,
      title,
      summary,
      date,
      updated,
      project,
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

  const newer =
    pageNumber > 1
      ? `<a class="blog-pagination-link blog-pagination-link--newer" href="${blogIndexPagePath(pageNumber - 1)}" rel="prev">Newer posts</a>`
      : '<span class="blog-post-nav-spacer" aria-hidden="true"></span>';
  const older =
    pageNumber < totalPages
      ? `<a class="blog-pagination-link blog-pagination-link--older" href="${blogIndexPagePath(pageNumber + 1)}" rel="next">Older posts</a>`
      : '<span class="blog-post-nav-spacer" aria-hidden="true"></span>';

  return `
        <nav class="blog-pagination" aria-label="Blog pages">
          ${newer}
          <span class="blog-pagination-status">Page ${pageNumber} of ${totalPages}</span>
          ${older}
        </nav>`;
}

const intro =
  'I write about the software I build, the things I fix around the house, and what I learn along the way.';
function listing(p) {
  return `<article class="listing" data-year="${p.year}" data-topic="${escapeHtml(p.topic)}">
 ${p.meta}<div><h3><a href="/blog/${p.slug}/">${escapeHtml(p.title)}</a></h3>
 <p>${escapeHtml(p.blurb)}</p></div></article>`;
}
function spotlight(p) {
  const image = PROJECTS_BY_ID[p.projectId]?.cardVisual;
  return `<section class="wrap spotlight ${image ? '' : 'text-only'}" aria-labelledby="featured">
 ${image ? `<div class="capture"><img src="${image.src}" alt="${escapeHtml(image.alt)}" width="${image.width}" height="${image.height}"></div>` : ''}
 <div class="feature-copy"><div class="label">Featured post</div>
 <h2 id="featured"><a href="/blog/${p.slug}/">${escapeHtml(p.title)}</a></h2>
 <p>${escapeHtml(p.blurb)}</p>${p.meta}<span class="inline" aria-hidden="true">Read the post</span></div></section>`;
}
function renderBlogIndex(posts, pageNumber = 1) {
  const total = Math.ceil(posts.length / BLOG_POSTS_PER_PAGE);
  const lead = posts.find((p) => p.featured) || posts[0];
  const featured = pageNumber === 1 && lead;
  const ordered = lead ? [lead, ...posts.filter((p) => p !== lead)] : [];
  const entries = ordered
    .slice((pageNumber - 1) * BLOG_POSTS_PER_PAGE, pageNumber * BLOG_POSTS_PER_PAGE)
    .filter((p) => p !== featured);
  return pageShell({
    activePage: 'blog',
    title: 'Blog' + (pageNumber > 1 ? ' · Page ' + pageNumber : '') + ' | Andrew Ryder',
    description: intro,
    canonical: SITE_ORIGIN + blogIndexPagePath(pageNumber),
    mainContent: `${mast('blog', 'Blog', intro)}${featured ? spotlight(featured) : ''}
 <div class="archive"><section class="wrap"><div class="row"><h2>${featured && entries.length ? 'More posts' : 'Posts'}</h2>
 <div class="pair"><a class="inline" href="/blog/archive/">Search the archive</a><a class="inline" href="/blog/feed.xml">RSS feed</a></div></div>
 ${entries.map(listing).join('')}
 ${renderBlogPagination(pageNumber, total)}
 </section></div>`,
  });
}
function renderArchive(posts) {
  const options = (field) =>
    [...new Set(posts.map((p) => p[field]))].map((t) => '<option>' + escapeHtml(t) + '</option>').join('');
  return pageShell({
    activePage: 'blog',
    title: 'Blog archive | Andrew Ryder',
    canonical: SITE_ORIGIN + '/blog/archive/',
    description: 'Browse all posts by topic and year.',
    script: 'archive',
    mainContent: `<section class="wrap archive"><a href="/blog/" class="inline">Back to the blog</a><h1>Blog archive</h1>
 <form role="search" id="archive-search" hidden>
 <label>Search posts<input type="search" name="q" maxlength="140" placeholder="Title or summary"></label>
 <label>Topic<select name="topic"><option value="">All topics</option>${options('topic')}</select></label>
 <label>Year<select name="year"><option value="">All years</option>${options('year')}</select></label>
 <button type="reset" class="inline">Clear filters</button></form>
 <h2 id="archive-count" aria-live="polite">All posts</h2>${posts.map(listing).join('')}</section>`,
  });
}
function renderBlogPost(post, posts, index) {
  const next = posts[index + 1] || posts[0];
  const id = post.projectId;
  const link = id ? projectPath(id) : post.project?.url;
  const label = PROJECTS_BY_ID[id]?.name || post.project?.name || 'Related project';
  const related = link
    ? `<div class="see"><a class="inline" href="${escapeHtml(link)}">${escapeHtml(label)}</a></div>`
    : '';
  const guide = post.toc
    ? `<aside>
 <nav class="toc" aria-label="In this post"><div class="label">In this post</div>${post.toc}</nav>
 <details><summary>In this post</summary><nav class="compact" aria-label="In this post">${post.toc}</nav></details>
 ${related}</aside>`
    : '';
  const updated =
    post.updated && parsePostDate(post.updated) !== post.sortKey
      ? 'Updated ' + formatDisplayDate(post.updated)
      : '';
  return pageShell({
    activePage: 'blog',
    title: post.title + ' | Andrew Ryder',
    description: post.summary || post.title,
    canonical: SITE_ORIGIN + '/blog/' + post.slug + '/',
    ogType: 'article',
    script: 'reader',
    mainContent: `<article class="wrap reader">
 <div class="opening"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/blog/">Blog</a></nav>
 <h1>${escapeHtml(post.title)}</h1><div class="byline"><a href="/about/">Andrew Ryder</a><span aria-hidden="true">·</span>${post.meta}${updated}</div></div>
 <p class="print-source">${SITE_ORIGIN}/blog/${escapeHtml(post.slug)}/</p>
 <div class="reading">${guide}<div class="prose">${post.htmlBody}${!guide ? related : ''}</div></div>
 <nav class="after" aria-label="More from the blog">
 ${next !== post ? `<div><div class="label">Keep reading</div><a class="nextpost" href="/blog/${next.slug}/">${escapeHtml(next.title)}</a></div>` : ''}
 <a class="inline" href="/blog/">All posts</a></nav></article>`,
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

function portrait() {
  // Match the 125% image inside the responsive portrait disc in style.css.
  const sizes =
    '(max-width: 354px) 70px, (max-width: 460px) 84px, (max-width: 735px) 95px, (max-width: 1050px) 32vw, min(31vw, 384px)';
  const sources = [256, 384, 768]
    .map((width) => `${assetUrl(`assets/images/portrait-${width}.webp`)} ${width}w`)
    .join(', ');
  return `<picture>
    <source type="image/webp" srcset="${sources}" sizes="${sizes}">
    <img src="${assetUrl('assets/images/portrait.png')}" alt="Illustrated portrait of Andrew Ryder" width="1024" height="764">
  </picture>`;
}

async function buildPages(posts) {
  for (const [activePage, route, label, description] of htmlPages) {
    const path = route.slice(1) + 'index.html';
    const source = await readFile(resolve(root, path), 'utf8');
    let slots = {};
    if (activePage === 'home') slots = homeSlots(posts);
    if (activePage === 'projects') slots = projectSlots(posts);
    if (activePage === 'creative') slots.gallery = gallery();
    if (activePage === 'contact') slots.letter = artwork(activePage);
    const mainContent = source.replace(/<!-- ([-\w]+) -->/g, (_, key) => {
      if (key === 'portrait') return portrait();
      if (key === 'mast') return mast(activePage, label, description);
      if (!(key in slots)) throw Error('Missing ' + key + ' in ' + path);
      return slots[key];
    });
    const script = { creative: 'photography', contact: 'contact', projects: 'projects' }[activePage];
    const title = activePage === 'home' ? 'Andrew Ryder | ' + label : label + ' | Andrew Ryder';
    const outputPage = pageShell({
      activePage,
      canonical: SITE_ORIGIN + route,
      mainContent,
      title,
      description,
      script,
    });
    await mkdir(resolve(output, path, '..'), { recursive: true });
    await writeFile(resolve(output, path), outputPage);
  }
}

async function buildProjectPages(posts) {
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
      style: 'project',
      mainContent: renderProjectDetailMain(project, posts),
    });

    await writeFile(resolve(projectDir, 'index.html'), html, 'utf8');
    count += 1;
  }
  console.log(`Generated ${count} project detail page(s) in ${resolve(output, 'projects')}`);
}

async function buildBlog(posts) {
  const archive = resolve(output, 'blog', 'archive');
  await mkdir(archive, { recursive: true });
  await writeFile(resolve(archive, 'index.html'), renderArchive(posts));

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
    console.log(
      `Generated ${totalPages - 1} additional blog index page(s) in ${resolve(blogOutput, 'page')}`,
    );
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

const posts = await loadBlogPosts();
await buildPages(posts);
await buildProjectPages(posts);
await buildBlog(posts);

// The sitemap plugin includes every .html file. Keep the error response out of it.
await writeFile(
  resolve(output, '404.htm'),
  pageShell({
    activePage: 'missing',
    style: 'missing',
    title: 'Page not found | Andrew Ryder',
    description: 'This page could not be found.',
    canonical: SITE_ORIGIN + '/404.htm',
    mainContent: `<section class="wrap lost">
    <div><div class="overline">404 · Page not found</div>
    <h1>Off the <em>map.</em></h1>
    <p>I couldn’t find that page. The link may have changed, or the address might be missing a piece.</p>
    <div class="pair"><a class="button primary" href="/">Back home</a>
    <a class="inline" href="/projects/">Projects</a><a class="inline" href="/blog/archive/">Blog archive</a></div></div>
    <div class="compass" aria-hidden="true"><svg class="relief" viewBox="0 0 600 450" preserveAspectRatio="none" fill="none" stroke="currentColor"></svg>${artwork('compass')}</div>
    </section>`,
  }),
);

console.log(`Built static site in ${output}`);
