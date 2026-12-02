import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'dist');
const siteOrigin = 'https://www.andrewtryder.com';
const ogImage = `${siteOrigin}/assets/images/og-andrew-ryder.jpg`;

const deployablePaths = [
  'index.html',
  'about',
  'contact',
  'creative',
  'home-assistant',
  'projects',
  'css',
  'js',
  'assets',
  'favicon.ico',
  'apple-touch-icon.png',
];

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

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

function siteNav(activePage) {
  const link = (href, label, key) => {
    const isActive = activePage === key;
    const activeAttrs = isActive ? ' class="nav-link active" aria-current="page"' : ' class="nav-link"';
    return `<a href="${href}"${activeAttrs}>${label}</a>`;
  };

  return `
      <nav class="site-nav" aria-label="Primary Navigation">
        ${link('/', 'Home', 'home')}
        ${link('/projects/', 'Projects', 'projects')}
        ${link('/home-assistant/', 'Home Assistant', 'home-assistant')}
        ${link('/blog/', 'Blog', 'blog')}
        ${link('/about/', 'About', 'about')}
        ${link('/creative/', 'Photography', 'creative')}
        ${link('/contact/', 'Contact', 'contact')}
      </nav>`;
}

function siteFooter() {
  return `
  <footer class="site-footer">
    <div class="container footer-content">
      <p class="footer-note">
        Andrew Ryder
      </p>
      <div class="footer-links">
        <a href="https://github.com/andrewtryder" target="_blank" rel="noopener">GitHub</a>
        <a href="https://www.flickr.com/photos/andrewtryder/" target="_blank" rel="noopener">Flickr</a>
        <a href="mailto:atr@andrewtryder.com">Email</a>
      </div>
    </div>
  </footer>`;
}

function headMeta({
  title,
  description,
  canonical,
  ogType = 'website',
}) {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  const safeCanonical = escapeHtml(canonical);

  return `
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDescription}">
  <link rel="canonical" href="${safeCanonical}">
  <link rel="alternate" type="application/rss+xml" title="Andrew Ryder — Blog" href="/blog/feed.xml">

  <!-- Favicon -->
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/images/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/assets/images/favicon-16x16.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">

  <!-- Open Graph -->
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="${safeDescription}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:url" content="${safeCanonical}">
  <meta property="og:site_name" content="Andrew Ryder">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Andrew Ryder — Software, systems, and practical problem-solving">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${ogImage}">

  <!-- Typography -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap" rel="stylesheet">

  <link rel="stylesheet" href="/css/style.css">`;
}

function pageShell({ title, description, canonical, ogType, activePage, mainContent }) {
  return `<!doctype html>
<html lang="en">
<head>${headMeta({ title, description, canonical, ogType })}
</head>
<body>
  <a href="#main-content" class="skip-link">Skip to main content</a>

  <header class="site-header">
    <div class="container nav-wrap">
      <a href="/" class="site-title" aria-label="Andrew Ryder Home">Andrew Ryder</a>${siteNav(activePage)}
    </div>
  </header>

  <main id="main-content">
${mainContent}
  </main>
${siteFooter()}
</body>
</html>
`;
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
      htmlBody: marked.parse(content),
      sortKey: parsePostDate(date),
    });
  }

  posts.sort((a, b) => b.sortKey - a.sortKey);
  return posts;
}

function renderBlogIndex(posts) {
  const entries = posts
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
          <span class="label-tech">Writing</span>
          <h1 class="section-title">Blog</h1>
          <p class="section-intro">Notes on building software, infrastructure, and domain-specific tools.</p>
        </div>
        <div class="blog-list">
${entries || '          <p class="muted">No posts yet.</p>'}
        </div>
      </div>
    </section>`;

  return pageShell({
    title: 'Blog — Andrew Ryder',
    description: 'Essays and notes on software, systems, and practical problem-solving by Andrew Ryder.',
    canonical: `${siteOrigin}/blog/`,
    activePage: 'blog',
    mainContent,
  });
}

function renderBlogPost(post, posts, index) {
  const canonical = `${siteOrigin}/blog/${post.slug}/`;
  const prevPost = posts[index + 1] ?? null;
  const nextPost = posts[index - 1] ?? null;

  const updatedMeta =
    post.updated && String(post.updated) !== String(post.date)
      ? `<span class="blog-post-updated">Updated ${escapeHtml(formatDisplayDate(post.updated))}</span>`
      : '';

  const projectLink = post.project
    ? `<a class="blog-post-project-link" href="${escapeHtml(post.project.url)}" target="_blank" rel="noopener">About ${escapeHtml(post.project.name)} &rarr;</a>`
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
      const link = `${siteOrigin}/blog/${post.slug}/`;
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
    <title>Andrew Ryder — Blog</title>
    <link>${siteOrigin}/blog/</link>
    <description>Essays and notes on software, systems, and practical problem-solving.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>${items}
  </channel>
</rss>
`;
}

async function buildBlog() {
  const posts = await loadBlogPosts();
  const blogOutput = resolve(output, 'blog');
  await mkdir(blogOutput, { recursive: true });

  await writeFile(resolve(blogOutput, 'index.html'), renderBlogIndex(posts), 'utf8');
  await writeFile(resolve(blogOutput, 'feed.xml'), renderBlogFeed(posts), 'utf8');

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
  deployablePaths.map((path) => cp(resolve(root, path), resolve(output, path), { recursive: true })),
);

await buildBlog();

console.log(`Built static site in ${output}`);