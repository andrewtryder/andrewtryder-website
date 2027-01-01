import { readFileSync } from 'node:fs';
import { photographs } from '../data/photography.mjs';
import {
  FEATURED_INDEPENDENT_APP_IDS,
  FEATURED_TOOL_IDS,
  HOME_ASSISTANT_INTEGRATIONS,
  PROJECT_CATEGORIES,
  PROJECTS_BY_ID,
} from '../data/projects.mjs';
export const SITE_ORIGIN = 'https://www.andrewtryder.com';
export const OG_IMAGE = `${SITE_ORIGIN}/assets/images/og-andrew-ryder.jpg`;
export const OG_IMAGE_ALT =
  'Andrew Ryder — Building useful software. Supporting meaningful work. Independent developer in New Hampshire.';

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderInlineCode(text) {
  const escaped = escapeHtml(text);
  return escaped.replace(/`([^`]+)`/g, '<code>$1</code>');
}

const esc = escapeHtml;
const nav = [
  ['projects', 'Projects'],
  ['about', 'About'],
  ['blog', 'Blog'],
  ['creative', 'Photography'],
];
const brand =
  '<a class="brand" href="/"><svg class="atr" viewBox="0 0 118.182 80" aria-hidden="true"><path class="sides" d="M32 0H41.7L25.9 39.5H60V48.5H22.3L9.7 80H0Z M93 0A24.25 24.25 0 0 1 99.3 47.65L112.24 80H102.54L89.94 48.5H69V39.5H93A15.25 15.25 0 0 0 93 9Z"/><path fill="currentColor" d="M41.7 0H93V9H69V80H60V9H38.1Z"/></svg><span>Andrew Ryder</span></a>';
export function renderSiteHeader(active) {
  const current = (slug) => (active === slug ? ' aria-current="page"' : '');
  const work = (cls) =>
    `<a class="${cls}" href="${active === 'contact' ? '#email' : '/contact/'}"${current('contact')}>Work with me</a>`;
  return `<header><div class="bar wrap">${brand}
 <nav class="links" id="site-menu" aria-label="Main">
 ${nav.map(([slug, label]) => `<a href="/${slug}/"${current(slug)}>${label}</a>`).join('\n')}${work('mobile')}</nav>
 <div class="actions"><button class="mode" aria-label="Toggle theme"></button>${work('button')}
 <button class="navbtn" aria-label="Open menu" aria-controls="site-menu"></button></div></div></header>`;
}
export function renderSiteFooter() {
  return `<footer class="wrap"><div class="bar">${brand}
 <a href="https://github.com/andrewtryder">GitHub</a><a href="/blog/">Blog</a>
 <a href="mailto:atr@andrewtryder.com">atr@andrewtryder.com</a></div></footer>`;
}
export function invitation(page) {
  if (page === 'contact') return '';
  return `<section class="contact" id="contact"><div class="wrap flex">
 <div><h2>Let’s talk.</h2><p>${page === 'about' ? 'I’m open to consulting, individual projects, and full-time roles. Tell me a little about your team and what you’re working on.' : 'Tell me what you’re working on, even if you’re still figuring out what you need. I’m open to consulting, individual projects, and full-time roles.'}</p></div>
 <div class="pair"><a class="button primary" href="mailto:atr@andrewtryder.com">Email me</a>
 <a class="inline" href="/contact/">Contact details</a></div></div></section>`;
}
const art = new Map();
export function artwork(page) {
  const name = page === 'creative' ? 'photography' : page;
  if (!art.has(name))
    art.set(name, readFileSync(new URL(`../assets/artwork/${name}.svg`, import.meta.url), 'utf8'));
  return art.get(name);
}
export function mast(page, title, intro) {
  return `<div class="mast"><div class="wrap"><h1>${esc(title)}</h1><p>${esc(intro)}</p>
 <div class="landmark" aria-hidden="true"><svg class="terrain" viewBox="0 0 600 450" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1.4"></svg>${artwork(page)}</div></div></div>`;
}
export function homeSlots(posts) {
  const featured = FEATURED_INDEPENDENT_APP_IDS.map((id) => {
    const p = PROJECTS_BY_ID[id],
      image = p.cardVisual;
    return `<article class="case" id="${id}" data-copy="${esc(p.previewText || p.summary)}" data-url="${esc(p.publicUrl || '')}">
  <div class="art"><img class="screen" src="${image.src}" width="${image.width}" height="${image.height}" alt="${esc(image.alt)}"></div>
  <h3>${esc(p.name)}</h3><p>${esc(p.homeSummary || p.summary)}</p>
  <a class="inline preview" href="${p.detailPagePath}" aria-label="Preview project · ${esc(p.name)}" aria-haspopup="dialog">Preview project</a></article>`;
  }).join('\n');
  const selected = FEATURED_TOOL_IDS.map((id) => {
    const p = PROJECTS_BY_ID[id];
    return `<a class="entry" href="${p.detailPagePath}"><h3>${esc(p.name)}</h3><p>${esc(p.homeSummary || p.summary)}</p></a>`;
  }).join('\n');
  const latest = posts
    .slice(0, 3)
    .map((p) => `<a class="entry short-post" href="/blog/${p.slug}/">${p.time}<h3>${esc(p.title)}</h3></a>`)
    .join('\n');
  return { featured, selected, latest };
}

const catalog = { ...PROJECTS_BY_ID };
for (const integration of HOME_ASSISTANT_INTEGRATIONS) {
  catalog[integration.repo] = {
    ...integration,
    id: integration.repo,
    repoUrl: 'https://github.com/andrewtryder/' + integration.repo,
  };
}
export function projectPath(id) {
  const group = PROJECT_CATEGORIES.find((c) => c.projectIds.includes(id));
  if (!group) throw Error('No directory group for ' + id);
  return catalog[id].detailPagePath || `/projects/?topic=${group.id}#${id}`;
}
function actionLinks(p, posts, showDetails) {
  const story = posts.find((a) => a.slug === p.storySlug || p.articleUrl === '/blog/' + a.slug + '/');
  const actions = [
    [showDetails && p.detailPagePath, p.id === 'muni-monitor' ? 'Case study' : 'Project details'],
    [p.publicUrl, p.id === 'py-herohealth' ? 'PyPI' : 'Visit site'],
    [p.repoUrl, 'GitHub'],
    [p.downloadUrl, 'Releases'],
    [story && '/blog/' + story.slug + '/', 'Read the story'],
  ];
  return actions
    .filter(([href]) => href)
    .map(
      ([href, label]) =>
        `<a class="inline" href="${esc(href)}" aria-label="${label} · ${esc(p.name)}">${label}</a>`,
    )
    .join('\n');
}

function projectImage(p) {
  const src = p.previewImage || p.cardVisual?.src || p.caseStudy?.screenshot?.src;
  if (!src) return '';
  return `<img src="${esc(src)}" alt="${esc(p.cardVisual?.alt || p.name + ' screenshot')}" loading="lazy">`;
}
export function projectSlots(posts) {
  const seen = new Set();
  const categories = PROJECT_CATEGORIES.map(({ id, title, projectIds }) => [id, title, projectIds.length]);
  categories.push(['all', 'All projects', Object.keys(catalog).length]);
  const filters = categories
    .map(
      ([id, name, count]) =>
        `<a data-topic="${id}" href="?topic=${id}">${esc(name)}<span>${count}</span></a>`,
    )
    .join('\n');
  const options = categories
    .map(([id, name, count]) => `<option value="${id}">${esc(name)} (${count})</option>`)
    .join('\n');
  const directory = PROJECT_CATEGORIES.map(({ id, title, projectIds }) => {
    const intro =
      id === 'home-automation'
        ? '<p class="explanation">Home Assistant brings connected devices and online services into one dashboard. I built these integrations so you can check things like the oil tank, the electric bill, or a prescription refill in the same place.</p>'
        : '';
    const note = posts.find(
      (p) => p.slug === { local: 'church-announcement-display', systems: 'domain-cleanup' }[id],
    );
    const rows = projectIds
      .map((key) => {
        const p = catalog[key];
        if (!p || seen.has(key)) throw Error('Unknown or repeated project: ' + key);
        seen.add(key);
        const image = projectImage(p);
        const zoom = image
          ? `<button type="button" class="shot" data-image="${esc(p.previewImage || p.cardVisual?.src || p.caseStudy.screenshot.src)}" aria-label="Enlarge ${esc(p.name)} preview">${image}<svg width="17" height="17" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="8" r="5.8"/><path d="M12 12l6 6M8 5v6M5 8h6"/></svg></button>`
          : '';
        return `<article class="project${image ? ' pictured' : ''}" id="${key}" data-tags="${esc(p.keywords || '')}" data-group="${id}">
   ${zoom}<div class="copy"><h3><a href="${esc(p.detailPagePath || p.publicUrl || p.repoUrl)}">${esc(p.name)}</a></h3>
   <p>${esc(p.blurb || p.directorySummary || p.description)}</p>
   <div class="project-links">${actionLinks(p, posts, true)}</div></div></article>`;
      })
      .join('\n');
    return `<section class="sheet" data-id="${id}" aria-labelledby="title-${id}"><h2 id="title-${id}">${esc(title)}</h2>${intro}${rows}
  ${note ? `<aside class="related"><span>From the blog</span><a href="/blog/${note.slug}/">${esc(note.title)}</a></aside>` : ''}</section>`;
  }).join('\n');
  if (seen.size !== Object.keys(catalog).length)
    throw Error('Unlisted projects: ' + Object.keys(catalog).filter((k) => !seen.has(k)));
  return { filters, options, directory };
}

export function renderProjectDetailMain(p, posts) {
  const group = PROJECT_CATEGORIES.find((c) => c.projectIds.includes(p.id));
  const back = `/projects/?topic=${group.id}#${p.id}`;
  const c = p.caseStudy;
  const links = actionLinks(p, posts, false);
  const image = c.screenshot;
  const img = image
    ? `<img src="${esc(image.src)}" alt="${esc(image.alt)}" width="${image.width}" height="${image.height}">${image.caption ? '<figcaption>' + esc(image.caption) + '</figcaption>' : ''}`
    : c.diagram
      ? ''
      : projectImage(p);
  const section = (label, body) =>
    body ? `<section><h2>${label}</h2><p>${renderInlineCode(body)}</p></section>` : '';
  const features = c.whatItDoes?.length
    ? `<section><h2>What it does</h2><ul>${c.whatItDoes.map((t) => '<li>' + renderInlineCode(t) + '</li>').join('')}</ul></section>`
    : '';
  return `<article class="wrap study"><nav class="path" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/projects/">Projects</a><span>/</span><a class="inline" href="${back}">${esc(group.title)}</a></nav>
 <h1>${esc(p.name)}</h1><p class="summary">${renderInlineCode(c.subtitle)}</p>
 ${links ? '<div class="pair">' + links + '</div>' : ''}${img ? '<figure>' + img + '</figure>' : ''}
 ${section('Overview', c.overview)}${section('The problem', c.problem)}${section('What I built', c.whatIBuilt)}${c.diagram === 'muni-monitor-architecture' ? '<section><h2>Conceptual architecture</h2>' + renderMuniMonitorArchitectureDiagram() + '</section>' : ''}${features}
 ${section('How it works', c.howItWorks)}${section('Engineering decisions', c.engineeringDecisions)}${section('The result', c.result)}${section('Availability', c.availability)}
 <div class="back"><a class="inline" href="${back}">Back to ${esc(group.title)}</a></div></article>`;
}

export function gallery() {
  const { lead, landscapes, architecture } = photographs;
  function frame(p) {
    const base = '/assets/images/photography/' + p.file;
    const small = p.width < p.height ? 533 : 800;
    const sizes =
      p === lead
        ? '(min-width: 1300px) 1140px, 91vw'
        : '(max-width: 735px) 89vw, (min-width: 1300px) 555px, 45vw';
    const candidates = (type) => `${base}-800w.${type} ${small}w, ${base}-1600w.${type} ${p.width}w`;
    return `<figure id="${p.id}" class="print-frame">
   <a class="view-photo" href="${base}-1600w.jpg" data-photo-lightbox aria-label="View ${esc(p.title)}, ${esc(p.place)}" aria-haspopup="dialog" aria-controls="viewer">
   <picture><source type="image/webp" srcset="${candidates('webp')}" sizes="${sizes}">
   <img src="${base}-1600w.jpg" srcset="${candidates('jpg')}" sizes="${sizes}" width="${p.width}" height="${p.height}" ${p === lead ? 'fetchpriority="high"' : 'loading="lazy"'} alt="${esc(p.alt)}"></picture></a>
   <figcaption><div><span class="name">${esc(p.title)}</span><span class="place">${esc(p.place)}</span></div>
   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.6"><path d="M9 4H4V9M15 4H20V9M4 15V20H9M15 20H20V15"/></svg></figcaption></figure>`;
  }
  return `<div class="hero-photo">${frame(lead)}</div>
 <section class="series"><h2>Landscapes</h2><div class="pairs">${landscapes.map(frame).join('')}</div></section>
 <section class="series"><h2>Architecture</h2><div class="interiors"><div class="stack">${architecture.slice(0, 2).map(frame).join('')}</div>${architecture.slice(2).map(frame).join('')}</div></section>`;
}

export function renderMuniMonitorArchitectureDiagram() {
  return `        <figure class="architecture-figure">
          <div class="architecture-svg-wrap" tabindex="0" role="region" aria-label="Muni Monitor architecture diagram">
            <svg
              class="architecture-svg"
              viewBox="0 0 920 220"
              role="img"
              aria-labelledby="muni-arch-title muni-arch-desc"
            >
              <title id="muni-arch-title">Muni Monitor conceptual architecture pipeline</title>
              <desc id="muni-arch-desc">
                Five-stage processing flow: municipal document and recording sources connect to automated discovery and collection, followed by AI-assisted document and audio processing, structured meeting records, and town-specific publication workflows.
              </desc>
              <defs>
                <marker id="muni-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 1 1 L 9 5 L 1 9 z" fill="#365B50"></path>
                </marker>
              </defs>

              <!-- Stage 1 -->
              <rect x="12" y="28" width="154" height="156" rx="3" fill="#FAF8F3" stroke="#A8B1A4" stroke-width="1.25"></rect>
              <text x="24" y="54" font-family="IBM Plex Mono, monospace" font-size="11" fill="#53605C">01 / SOURCES</text>
              <text x="24" y="80" font-family="Plex, sans-serif" font-size="14" font-weight="600" fill="#202A28">Municipal</text>
              <text x="24" y="98" font-family="Plex, sans-serif" font-size="14" font-weight="600" fill="#202A28">Sources</text>
              <text x="24" y="124" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">Agendas &amp; minutes</text>
              <text x="24" y="141" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">CivicPlus &amp; archives</text>
              <text x="24" y="158" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">Broadcast media</text>

              <line x1="166" y1="106" x2="192" y2="106" stroke="#365B50" stroke-width="1.75" marker-end="url(#muni-arrow)"></line>

              <!-- Stage 2 -->
              <rect x="196" y="28" width="154" height="156" rx="3" fill="#FAF8F3" stroke="#A8B1A4" stroke-width="1.25"></rect>
              <text x="208" y="54" font-family="IBM Plex Mono, monospace" font-size="11" fill="#53605C">02 / INGEST</text>
              <text x="208" y="80" font-family="Plex, sans-serif" font-size="14" font-weight="600" fill="#202A28">Discovery &amp;</text>
              <text x="208" y="98" font-family="Plex, sans-serif" font-size="14" font-weight="600" fill="#202A28">Collection</text>
              <text x="208" y="124" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">Scheduled polls</text>
              <text x="208" y="141" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">SHA-256 verification</text>
              <text x="208" y="158" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">Recording matching</text>

              <line x1="350" y1="106" x2="376" y2="106" stroke="#365B50" stroke-width="1.75" marker-end="url(#muni-arrow)"></line>

              <!-- Stage 3 -->
              <rect x="380" y="28" width="160" height="156" rx="3" fill="#EFECE4" stroke="#365B50" stroke-width="1.5"></rect>
              <text x="392" y="54" font-family="IBM Plex Mono, monospace" font-size="11" fill="#365B50">03 / PROCESS</text>
              <text x="392" y="80" font-family="Plex, sans-serif" font-size="14" font-weight="600" fill="#202A28">AI &amp; Audio</text>
              <text x="392" y="98" font-family="Plex, sans-serif" font-size="14" font-weight="600" fill="#202A28">Processing</text>
              <text x="392" y="124" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">Durable Workflows</text>
              <text x="392" y="141" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">FFmpeg Containers</text>
              <text x="392" y="158" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">Gemini structured AI</text>

              <line x1="540" y1="106" x2="566" y2="106" stroke="#365B50" stroke-width="1.75" marker-end="url(#muni-arrow)"></line>

              <!-- Stage 4 -->
              <rect x="570" y="28" width="154" height="156" rx="3" fill="#FAF8F3" stroke="#A8B1A4" stroke-width="1.25"></rect>
              <text x="582" y="54" font-family="IBM Plex Mono, monospace" font-size="11" fill="#53605C">04 / STATE</text>
              <text x="582" y="80" font-family="Plex, sans-serif" font-size="14" font-weight="600" fill="#202A28">Structured</text>
              <text x="582" y="98" font-family="Plex, sans-serif" font-size="14" font-weight="600" fill="#202A28">Records</text>
              <text x="582" y="124" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">Cloudflare D1 state</text>
              <text x="582" y="141" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">Revision history</text>
              <text x="582" y="158" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">Town isolation</text>

              <line x1="724" y1="106" x2="750" y2="106" stroke="#365B50" stroke-width="1.75" marker-end="url(#muni-arrow)"></line>

              <!-- Stage 5 -->
              <rect x="754" y="28" width="154" height="156" rx="3" fill="#FAF8F3" stroke="#A8B1A4" stroke-width="1.25"></rect>
              <text x="766" y="54" font-family="IBM Plex Mono, monospace" font-size="11" fill="#53605C">05 / PUBLISH</text>
              <text x="766" y="80" font-family="Plex, sans-serif" font-size="14" font-weight="600" fill="#202A28">Publication</text>
              <text x="766" y="98" font-family="Plex, sans-serif" font-size="14" font-weight="600" fill="#202A28">Workflows</text>
              <text x="766" y="124" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">Town-scoped feeds</text>
              <text x="766" y="141" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">Agenda, audio &amp; minutes</text>
              <text x="766" y="158" font-family="Plex, sans-serif" font-size="11.5" fill="#53605C">Rate-limited delivery</text>
            </svg>
          </div>
          <figcaption class="architecture-figcaption">
            Conceptual data flow from municipal document and media sources through isolated town-scoped processing and publication workflows.
          </figcaption>
          <ol class="architecture-stages-list">
            <li><strong>Sources:</strong> Public agendas, minutes, and meeting recordings.</li>
            <li><strong>Collection:</strong> Reusable integrations find new and updated material.</li>
            <li><strong>Processing:</strong> AI-assisted tools help summarize documents and audio.</li>
            <li><strong>Records:</strong> Meeting information is organized separately for each town.</li>
            <li><strong>Publication:</strong> Updates reach town-specific community channels.</li>
          </ol>
        </figure>`;
}
