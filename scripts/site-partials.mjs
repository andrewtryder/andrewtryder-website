import {
  FEATURED_INDEPENDENT_APP_IDS,
  FEATURED_TOOL_IDS,
  HOME_ASSISTANT_INTEGRATIONS,
  PROJECT_CATEGORIES,
  PROJECTS_BY_ID,
} from '../data/projects.mjs';

export const SITE_ORIGIN = 'https://www.andrewtryder.com';
export const OG_IMAGE = `${SITE_ORIGIN}/assets/images/og-andrew-ryder.jpg`;
export const OG_IMAGE_ALT = 'Andrew Ryder — Building useful software. Supporting meaningful work.';

const CATEGORY_LABELS = Object.fromEntries(PROJECT_CATEGORIES.map((cat) => [cat.id, cat.title]));

const PROJECT_TYPE_LABELS = {
  'independent-application': 'Independent application',
  tool: 'Tool / open-source software',
  library: 'Developer library',
};

const PUBLIC_AVAILABILITY_LABELS = {
  'public-web': 'Publicly accessible website',
  'private-application': 'Private application (no public site)',
  'pending-domain': 'Public website withheld pending custom domain',
  'open-source-download': 'Open-source download & repository',
  'source-only': 'Open-source repository',
  'static-demo': 'Public static demo & repository',
};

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

export function renderBrandLockup({ asLink = false, variant = 'header' } = {}) {
  const inner = `<img src="/assets/brand/atr-monogram-positive.svg" alt="" width="34" height="23" class="brand-lockup__mark" decoding="async">
        <span class="brand-lockup__name">Andrew Ryder</span>`;

  if (asLink) {
    return `<a href="/" class="brand-lockup brand-lockup--${escapeHtml(variant)}">
        ${inner}
      </a>`;
  }

  return `<div class="brand-lockup brand-lockup--${escapeHtml(variant)}">
            ${inner}
          </div>`;
}

export function getProjectActions(project, { includeDetail = true, compact = false } = {}) {
  const actions = [];

  if (project.publicUrl) {
    actions.push({
      kind: 'public',
      label: project.publicUrlLabel || 'Visit application',
      href: project.publicUrl,
      external: true,
      primary: true,
    });
  }

  if (project.downloadUrl) {
    actions.push({
      kind: 'download',
      label: compact ? 'Download' : project.downloadLabel || 'Download',
      srSuffix: compact ? `for ${project.name}` : null,
      href: project.downloadUrl,
      external: true,
      primary: actions.length === 0,
    });
  }

  if (project.repoUrl) {
    actions.push({
      kind: 'repo',
      label: compact ? 'Source code' : 'View source code',
      srSuffix: compact ? `for ${project.name}` : null,
      href: project.repoUrl,
      external: true,
      primary: actions.length === 0,
    });
  }

  if (project.articleUrl) {
    actions.push({
      kind: 'article',
      label: project.articleLabel || 'Read engineering notes',
      href: project.articleUrl,
      external: false,
      primary: false,
    });
  }

  if (includeDetail && project.detailPagePath) {
    const isSoleOrPrimary = actions.length === 0;
    actions.push({
      kind: 'detail',
      label: compact ? 'Project details' : 'View project details',
      srSuffix: `for ${project.name}`,
      href: project.detailPagePath,
      external: false,
      primary: isSoleOrPrimary,
    });
  }

  return actions;
}

function renderAction(action, { className = 'card-action-link', includeArrow = true, includeSrSuffix = true } = {}) {
  const attrs = action.external ? ' target="_blank" rel="noopener"' : '';
  const srHtml =
    includeSrSuffix && action.srSuffix ? ` <span class="visually-hidden">${escapeHtml(action.srSuffix)}</span>` : '';
  const arrow = includeArrow ? ' <span aria-hidden="true">&rarr;</span>' : '';
  return `<a href="${escapeHtml(action.href)}" class="${escapeHtml(className)}"${attrs}>${escapeHtml(action.label)}${srHtml}${arrow}</a>`;
}

export function renderSiteHeader(activePage) {
  const navItems = [
    { key: 'projects', href: '/projects/', label: 'Projects', isCta: false },
    { key: 'about', href: '/about/', label: 'About', isCta: false },
    { key: 'blog', href: '/blog/', label: 'Blog', isCta: false },
    { key: 'creative', href: '/creative/', label: 'Photography', isCta: false },
    { key: 'contact', href: '/contact/', label: 'Work with me', isCta: true },
  ];

  const linksHtml = navItems
    .map((item) => {
      const isActive = activePage === item.key;
      const classes = ['nav-link'];
      if (item.isCta) classes.push('nav-link--cta');
      if (isActive) classes.push('active');
      const currentAttr = isActive ? ' aria-current="page"' : '';
      return `          <li><a href="${item.href}" class="${classes.join(' ')}"${currentAttr}>${escapeHtml(item.label)}</a></li>`;
    })
    .join('\n');

  return `<header class="site-header">
    <div class="container nav-wrap">
      ${renderBrandLockup({ asLink: true, variant: 'header' })}
      <nav class="site-nav" aria-label="Primary">
        <button
          type="button"
          class="nav-toggle"
          popovertarget="site-menu"
          popovertargetaction="toggle"
          aria-controls="site-menu"
          aria-expanded="false"
        >
          <svg class="nav-toggle-icon" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <line x1="2" y1="4" x2="14" y2="4"></line>
            <line x1="2" y1="8" x2="14" y2="8"></line>
            <line x1="2" y1="12" x2="14" y2="12"></line>
          </svg>
          <span>Menu</span>
        </button>
        <ul id="site-menu" class="site-menu" popover="auto">
${linksHtml}
        </ul>
      </nav>
    </div>
  </header>`;
}

export function renderSiteFooter(year = new Date().getFullYear()) {
  return `<footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          ${renderBrandLockup({ asLink: false, variant: 'footer' })}
          <p class="footer-tagline">Building useful software. Supporting meaningful work.</p>
          <p class="footer-location">Based in New Hampshire.</p>
        </div>
        <div class="footer-group">
          <h2 class="footer-heading">Explore</h2>
          <ul class="footer-list">
            <li><a href="/projects/">Projects</a></li>
            <li><a href="/about/">About</a></li>
            <li><a href="/blog/">Blog</a></li>
            <li><a href="/creative/">Photography</a></li>
          </ul>
        </div>
        <div class="footer-group">
          <h2 class="footer-heading">Connect</h2>
          <ul class="footer-list">
            <li><a href="/contact/">Work with me</a></li>
            <li><a href="https://github.com/andrewtryder" target="_blank" rel="noopener">GitHub</a></li>
            <li><a href="mailto:atr@andrewtryder.com">Email</a></li>
            <li><a href="https://www.flickr.com/photos/andrewtryder/" target="_blank" rel="noopener">Flickr</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <p class="footer-copyright">&copy; ${escapeHtml(year)} Andrew Ryder</p>
      </div>
    </div>
  </footer>`;
}

export function renderFeaturedApplicationsGrid() {
  const appCards = FEATURED_INDEPENDENT_APP_IDS.map((id) => {
    const project = PROJECTS_BY_ID[id];
    const actions = getProjectActions(project, { includeDetail: true });
    const actionsHtml = actions
      .map((action) => {
        const cls = action.primary ? 'card-action-link' : 'card-secondary-link';
        return `                ${renderAction(action, { className: cls })}`;
      })
      .join('\n');

    const visualHtml = project.cardVisual
      ? `              <div class="project-card-media${project.cardVisual.isDiagram ? ' project-card-media--diagram' : ''}">
                <img
                  src="${escapeHtml(project.cardVisual.src)}"
                  alt="${escapeHtml(project.cardVisual.alt)}"
                  width="${escapeHtml(project.cardVisual.width)}"
                  height="${escapeHtml(project.cardVisual.height)}"
                  loading="lazy"
                  decoding="async"
                >
              </div>\n`
      : '';

    const headlineHtml = project.headline
      ? `                <p class="project-card-headline">${escapeHtml(project.headline)}</p>\n`
      : '';

    const availabilityHtml = project.cardNote
      ? `\n                <p class="project-card-availability">${escapeHtml(project.cardNote)}</p>`
      : '';

    return `          <article class="project-card">
${visualHtml}              <div class="project-card-body">
                <h3 class="project-card-title">${escapeHtml(project.name)}</h3>
${headlineHtml}                <p class="project-card-description">${renderInlineCode(project.summary)}</p>${availabilityHtml}
              </div>
              <div class="project-card-footer">
                <div class="project-card-actions">
${actionsHtml}
                </div>
              </div>
            </article>`;
  }).join('\n');

  return `<div class="featured-apps-grid">
${appCards}
        </div>`;
}

export function renderSelectedToolsList() {
  const toolRows = FEATURED_TOOL_IDS.map((id) => {
    const project = PROJECTS_BY_ID[id];
    const actions = getProjectActions(project, { includeDetail: true, compact: true });
    const actionsHtml = actions
      .map((action) => {
        const cls = action.primary ? 'tools-action-link tools-action-link--primary' : 'tools-action-link';
        return `                ${renderAction(action, { className: cls })}`;
      })
      .join('\n');

    const metaHtml = project.cardType
      ? ` <span class="tools-row-meta">${escapeHtml(project.cardType)}</span>`
      : '';

    return `          <article class="tools-row">
            <div class="tools-row-main">
              <div class="tools-row-heading">
                <h3 class="tools-row-title">${escapeHtml(project.name)}</h3>${metaHtml}
              </div>
              <p class="tools-row-desc">${renderInlineCode(project.summary)}</p>
            </div>
            <div class="tools-row-actions">
${actionsHtml}
            </div>
          </article>`;
  }).join('\n');

  const haRow = `          <article class="tools-row">
            <div class="tools-row-main">
              <div class="tools-row-heading">
                <h3 class="tools-row-title">Home Assistant integrations</h3> <span class="tools-row-meta">HACS</span>
              </div>
              <p class="tools-row-desc">Ten open-source custom integrations for heating oil, electricity tariffs, water treatment, communications, safety devices, and daily forecasts.</p>
            </div>
            <div class="tools-row-actions">
              <a href="/projects/#home-assistant" class="tools-action-link tools-action-link--primary">Browse integrations <span aria-hidden="true">&rarr;</span></a>
            </div>
          </article>`;

  return `<div class="tools-list">
${toolRows}
${haRow}
        </div>`;
}

export const renderFeaturedProjectsGrid = renderFeaturedApplicationsGrid;

export function renderProjectsDirectory() {
  const jumpLinks = [
    ...PROJECT_CATEGORIES.slice(0, 6).map((c) => ({ id: c.id, label: c.navLabel || c.title })),
    { id: 'home-assistant', label: 'Home Assistant' },
    ...PROJECT_CATEGORIES.slice(6).map((c) => ({ id: c.id, label: c.navLabel || c.title })),
  ]
    .map((item) => `          <a href="#${escapeHtml(item.id)}" class="category-nav-link">${escapeHtml(item.label)}</a>`)
    .join('\n');

  const renderCategoryBlock = (category) => {
    const items = category.projectIds
      .map((id) => {
        const project = PROJECTS_BY_ID[id];
        const isMajor = project.projectType === 'independent-application';
        const itemClass = isMajor ? 'directory-item directory-item--major' : 'directory-item';
        const actions = getProjectActions(project, { includeDetail: true });
        const linksHtml = actions
          .map((action) => {
            const cls = action.primary ? 'directory-action-link directory-action-link--primary' : 'directory-action-link';
            return `                  ${renderAction(action, { className: cls })}`;
          })
          .join('\n');

        const metaText = project.directoryMeta || project.cardType || '';
        const metaHtml = metaText
          ? `\n                  <p class="directory-item-meta">${escapeHtml(metaText)}</p>`
          : '';

        return `            <article class="${itemClass}">
              <div class="directory-item-header">
                <div>
                  <h3 class="directory-item-title">${escapeHtml(project.name)}</h3>${metaHtml}
                </div>
                <div class="directory-item-links">
${linksHtml}
                </div>
              </div>
              <p class="directory-item-headline">${escapeHtml(project.headline)}</p>
              <p class="directory-item-desc">${renderInlineCode(project.directorySummary || project.summary)}</p>
            </article>`;
      })
      .join('\n');

    return `        <section id="${escapeHtml(category.id)}" class="project-category">
          <div class="section-header section-header--compact">
            <h2 class="section-title">${escapeHtml(category.title)}</h2>
            <p class="section-intro">${escapeHtml(category.intro)}</p>
          </div>
          <div class="directory-list">
${items}
          </div>
        </section>`;
  };

  const firstSix = PROJECT_CATEGORIES.slice(0, 6).map(renderCategoryBlock).join('\n\n');
  const developerLibs = PROJECT_CATEGORIES.slice(6).map(renderCategoryBlock).join('\n\n');

  return `<nav class="category-nav" aria-label="Project categories">
${jumpLinks}
        </nav>

${firstSix}

${renderHomeAssistantSection()}

${developerLibs}`;
}

export function renderHomeAssistantSection() {
  const cards = HOME_ASSISTANT_INTEGRATIONS.map(
    (item) => `            <article class="ha-card">
              <div class="ha-card-header">
                <h3 class="ha-card-title">${escapeHtml(item.name)}</h3>
                <span class="ha-card-meta">${escapeHtml(item.license)}</span>
              </div>
              <p class="ha-card-desc">${escapeHtml(item.description)}</p>
              <div class="ha-card-links">
                <a href="https://github.com/andrewtryder/${escapeHtml(item.repo)}" target="_blank" rel="noopener">Repository &amp; docs <span aria-hidden="true">&rarr;</span></a>
                <a href="https://github.com/andrewtryder/${escapeHtml(item.repo)}/releases" target="_blank" rel="noopener">Releases <span aria-hidden="true">&rarr;</span></a>
              </div>
            </article>`,
  ).join('\n');

  return `        <section id="home-assistant" class="project-category">
          <div class="section-header section-header--compact">
            <p class="section-eyebrow">Home Assistant · Custom integrations</p>
            <h2 class="section-title">Home Assistant integrations</h2>
            <p class="ha-subheadline">Connect more of your devices and services.</p>
            <p class="section-intro">
              Many useful devices and online services operate within their own applications, making it difficult to monitor them together or include them in existing automations. I build Home Assistant integrations that bring their information and capabilities into a common platform across household hardware, heating and electricity, water treatment, communications, and online services.
            </p>
          </div>

          <div class="ha-grid">
${cards}
          </div>

          <div class="editorial-note ha-editorial-note">
            <p>
              These projects involve working with third-party APIs, authentication, asynchronous Python, device state, and the constraints of external services. Each integration is MIT-licensed and maintained in its own public repository with documentation and installation guidance for HACS and the Home Assistant Marketplace.
            </p>
          </div>
        </section>`;
}

export function renderMuniMonitorArchitectureDiagram() {
  return `        <figure class="architecture-figure">
          <div class="architecture-svg-wrap">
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
              <text x="24" y="80" font-family="IBM Plex Sans, sans-serif" font-size="14" font-weight="600" fill="#202A28">Municipal</text>
              <text x="24" y="98" font-family="IBM Plex Sans, sans-serif" font-size="14" font-weight="600" fill="#202A28">Sources</text>
              <text x="24" y="124" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">Agendas &amp; minutes</text>
              <text x="24" y="141" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">CivicPlus &amp; archives</text>
              <text x="24" y="158" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">Broadcast media</text>

              <line x1="166" y1="106" x2="192" y2="106" stroke="#365B50" stroke-width="1.75" marker-end="url(#muni-arrow)"></line>

              <!-- Stage 2 -->
              <rect x="196" y="28" width="154" height="156" rx="3" fill="#FAF8F3" stroke="#A8B1A4" stroke-width="1.25"></rect>
              <text x="208" y="54" font-family="IBM Plex Mono, monospace" font-size="11" fill="#53605C">02 / INGEST</text>
              <text x="208" y="80" font-family="IBM Plex Sans, sans-serif" font-size="14" font-weight="600" fill="#202A28">Discovery &amp;</text>
              <text x="208" y="98" font-family="IBM Plex Sans, sans-serif" font-size="14" font-weight="600" fill="#202A28">Collection</text>
              <text x="208" y="124" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">Scheduled polls</text>
              <text x="208" y="141" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">SHA-256 verification</text>
              <text x="208" y="158" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">Recording matching</text>

              <line x1="350" y1="106" x2="376" y2="106" stroke="#365B50" stroke-width="1.75" marker-end="url(#muni-arrow)"></line>

              <!-- Stage 3 -->
              <rect x="380" y="28" width="160" height="156" rx="3" fill="#EFECE4" stroke="#365B50" stroke-width="1.5"></rect>
              <text x="392" y="54" font-family="IBM Plex Mono, monospace" font-size="11" fill="#365B50">03 / PROCESS</text>
              <text x="392" y="80" font-family="IBM Plex Sans, sans-serif" font-size="14" font-weight="600" fill="#202A28">AI &amp; Audio</text>
              <text x="392" y="98" font-family="IBM Plex Sans, sans-serif" font-size="14" font-weight="600" fill="#202A28">Processing</text>
              <text x="392" y="124" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">Durable Workflows</text>
              <text x="392" y="141" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">FFmpeg Containers</text>
              <text x="392" y="158" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">Gemini structured AI</text>

              <line x1="540" y1="106" x2="566" y2="106" stroke="#365B50" stroke-width="1.75" marker-end="url(#muni-arrow)"></line>

              <!-- Stage 4 -->
              <rect x="570" y="28" width="154" height="156" rx="3" fill="#FAF8F3" stroke="#A8B1A4" stroke-width="1.25"></rect>
              <text x="582" y="54" font-family="IBM Plex Mono, monospace" font-size="11" fill="#53605C">04 / STATE</text>
              <text x="582" y="80" font-family="IBM Plex Sans, sans-serif" font-size="14" font-weight="600" fill="#202A28">Structured</text>
              <text x="582" y="98" font-family="IBM Plex Sans, sans-serif" font-size="14" font-weight="600" fill="#202A28">Records</text>
              <text x="582" y="124" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">Cloudflare D1 state</text>
              <text x="582" y="141" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">Revision history</text>
              <text x="582" y="158" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">Town isolation</text>

              <line x1="724" y1="106" x2="750" y2="106" stroke="#365B50" stroke-width="1.75" marker-end="url(#muni-arrow)"></line>

              <!-- Stage 5 -->
              <rect x="754" y="28" width="154" height="156" rx="3" fill="#FAF8F3" stroke="#A8B1A4" stroke-width="1.25"></rect>
              <text x="766" y="54" font-family="IBM Plex Mono, monospace" font-size="11" fill="#53605C">05 / PUBLISH</text>
              <text x="766" y="80" font-family="IBM Plex Sans, sans-serif" font-size="14" font-weight="600" fill="#202A28">Publication</text>
              <text x="766" y="98" font-family="IBM Plex Sans, sans-serif" font-size="14" font-weight="600" fill="#202A28">Workflows</text>
              <text x="766" y="124" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">Town-scoped feeds</text>
              <text x="766" y="141" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">Agenda, audio &amp; minutes</text>
              <text x="766" y="158" font-family="IBM Plex Sans, sans-serif" font-size="11.5" fill="#53605C">Rate-limited delivery</text>
            </svg>
          </div>
          <figcaption class="architecture-figcaption">
            Conceptual data flow from municipal document and media sources through isolated town-scoped processing and publication workflows.
          </figcaption>
          <ol class="architecture-stages-list">
            <li><strong>Municipal document and recording sources:</strong> Public agendas, official minutes PDFs, and municipal broadcasting platforms configured per municipality.</li>
            <li><strong>Automated discovery and collection:</strong> Scheduled Worker checks validate candidates, compute SHA-256 hashes, and match recordings by date and approved board mapping.</li>
            <li><strong>AI-assisted document and audio processing:</strong> Durable Cloudflare Workflows orchestrate Gemini summarization and transient FFmpeg container audio extraction without retaining source video files.</li>
            <li><strong>Structured meeting records:</strong> Cloudflare D1 persists meeting dossiers, revision diffs, processing queues, and strict town-by-town isolation boundaries.</li>
            <li><strong>Town-specific publication workflows:</strong> Deterministic formatters render agenda previews, observational audio recaps, official minutes updates, and weekly digests with fail-closed mode gates.</li>
          </ol>
        </figure>`;
}

export function renderProjectDetailMain(project) {
  const cs = project.caseStudy;
  const actions = getProjectActions(project, { includeDetail: false });
  const headerActionsHtml = actions.length
    ? `\n        <div class="project-detail-actions">
${actions
  .map((action) => {
    const cls = action.primary ? 'btn btn-primary' : 'btn btn-outline';
    return `          ${renderAction(action, { className: cls, includeSrSuffix: false })}`;
  })
  .join('\n')}
        </div>`
    : '';

  const categoryLabel = CATEGORY_LABELS[project.category] || 'Project';
  const typeLabel = PROJECT_TYPE_LABELS[project.projectType] || 'Application';
  const sourceLabel =
    project.sourceAvailability === 'private'
      ? 'Private repository'
      : project.license
        ? `Public repository (${project.license})`
        : 'Public repository';
  const availabilityLabel = PUBLIC_AVAILABILITY_LABELS[project.publicAvailability] || 'Active';

  const isPortraitShot = cs.screenshot && cs.screenshot.height > cs.screenshot.width;
  const screenshotHtml = cs.screenshot
    ? `      <figure class="project-detail-screenshot${isPortraitShot ? ' project-detail-screenshot--compact' : ''}">
        <img
          src="${escapeHtml(cs.screenshot.src)}"
          alt="${escapeHtml(cs.screenshot.alt)}"
          width="${escapeHtml(cs.screenshot.width)}"
          height="${escapeHtml(cs.screenshot.height)}"
          loading="eager"
          decoding="async"
        >
        <figcaption>${escapeHtml(cs.screenshot.caption)}</figcaption>
      </figure>\n`
    : '';

  const overviewHtml = cs.overview
    ? `      <section class="project-detail-section">
        <h2>Overview</h2>
        <p>${renderInlineCode(cs.overview)}</p>
      </section>\n`
    : '';

  const diagramHtml =
    cs.diagram === 'muni-monitor-architecture'
      ? `      <section class="project-detail-section">
        <h2>Conceptual architecture</h2>
${renderMuniMonitorArchitectureDiagram()}
      </section>\n`
      : '';

  const featuresHtml = cs.whatItDoes
    .map((item) => `          <li>${renderInlineCode(item)}</li>`)
    .join('\n');

  const extraSectionsHtml = (cs.sections || [])
    .map((sec) => {
      const paragraphs = (sec.paragraphs || []).map((p) => `        <p>${renderInlineCode(p)}</p>`).join('\n');
      const listHtml = sec.list?.length
        ? `\n        <ul class="project-detail-list">\n${sec.list.map((li) => `          <li>${renderInlineCode(li)}</li>`).join('\n')}\n        </ul>`
        : '';
      return `      <section class="project-detail-section">
        <h2>${escapeHtml(sec.title)}</h2>
${paragraphs}${listHtml}
      </section>`;
    })
    .join('\n\n');

  const footerActionsHtml = actions.length
    ? `\n        <div class="project-detail-footer-actions">
${actions
  .map((action) => {
    const cls = action.primary ? 'btn btn-primary' : 'text-link';
    return `          ${renderAction(action, { className: cls, includeSrSuffix: false })}`;
  })
  .join('\n')}
        </div>`
    : '';

  return `    <article class="project-detail">
      <div class="container">
        <header class="project-detail-header">
          <p class="project-detail-back">
            <a href="/projects/">&larr; Back to projects</a>
          </p>
          <p class="section-eyebrow">${escapeHtml(categoryLabel)}</p>
          <h1 class="project-detail-title">${escapeHtml(project.name)}</h1>
          <p class="project-detail-subtitle">${escapeHtml(cs.subtitle || project.headline)}</p>${headerActionsHtml}
        </header>

        <dl class="project-meta-grid">
          <div class="project-meta-item">
            <dt>Category</dt>
            <dd>${escapeHtml(categoryLabel)}</dd>
          </div>
          <div class="project-meta-item">
            <dt>Type</dt>
            <dd>${escapeHtml(typeLabel)}</dd>
          </div>
          <div class="project-meta-item">
            <dt>Source</dt>
            <dd>${escapeHtml(sourceLabel)}</dd>
          </div>
          <div class="project-meta-item">
            <dt>Availability</dt>
            <dd>${escapeHtml(availabilityLabel)}</dd>
          </div>
          <div class="project-meta-item">
            <dt>Status</dt>
            <dd>${escapeHtml(project.status)}</dd>
          </div>
        </dl>

        <div class="project-detail-body">
${screenshotHtml}${overviewHtml}      <section class="project-detail-section">
        <h2>The problem</h2>
        <p>${renderInlineCode(cs.problem)}</p>
      </section>

      <section class="project-detail-section">
        <h2>What I built</h2>
        <p>${renderInlineCode(cs.whatIBuilt)}</p>
      </section>

${diagramHtml}      <section class="project-detail-section">
        <h2>Key capabilities</h2>
        <ul class="project-detail-list">
${featuresHtml}
        </ul>
      </section>

      <section class="project-detail-section">
        <h2>Technical architecture</h2>
        <div class="project-tech-box">${renderInlineCode(cs.howItWorks)}</div>
      </section>

${extraSectionsHtml ? `${extraSectionsHtml}\n\n` : ''}      <section class="project-detail-section">
        <h2>Engineering decisions</h2>
        <p>${renderInlineCode(cs.engineeringDecisions)}</p>
      </section>

      <section class="project-detail-section">
        <h2>Availability &amp; notes</h2>
        <div class="editorial-note">
          <p>${renderInlineCode(cs.availability)}</p>
        </div>
      </section>
        </div>

        <footer class="project-detail-footer">
          <a href="/projects/" class="text-link">&larr; Browse all projects</a>${footerActionsHtml}
        </footer>
      </div>
    </article>`;
}

export function replaceSlot(html, slotName, replacement) {
  const startMarker = `<!-- site:${slotName}:start -->`;
  const endMarker = `<!-- site:${slotName}:end -->`;
  const startIdx = html.indexOf(startMarker);
  const endIdx = html.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    return html;
  }
  const before = html.slice(0, startIdx + startMarker.length);
  const after = html.slice(endIdx);
  return `${before}\n${replacement}\n${after}`;
}
