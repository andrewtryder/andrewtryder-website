// Reusable local release checks. Run `npm run build` first and install the
// Playwright browsers with `npx playwright install chromium firefox webkit`.
import { chromium, firefox, webkit } from 'playwright';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
const cardPath = '/assets/images/og-andrew-ryder.jpg';
const cardVersion = createHash('sha256')
  .update(await readFile(join(root, cardPath)))
  .digest('hex')
  .slice(0, 12);
const axe = await readFile(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const mime = {
  '.html': 'text/html',
  '.htm': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};
const server = createServer(async (req, res) => {
  try {
    const path = resolve(root, `.${decodeURIComponent(new URL(req.url, 'http://localhost').pathname)}`);
    if (path !== root && !path.startsWith(root + sep)) throw new Error('Invalid path');
    const file = (await stat(path)).isDirectory() ? join(path, 'index.html') : path;
    res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
const origin = `http://127.0.0.1:${server.address().port}`;
const failures = [];
// Optionally run a quick pass using an installed Chromium binary.
const executable = process.env.CHROMIUM_PATH;
const engines = executable ? { chromium } : { chromium, firefox, webkit };
const options = executable ? { headless: true, executablePath: executable } : { headless: true };
const check = (condition, description) => {
  if (!condition) failures.push(description);
};
async function pagesIn(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map(async (entry) => {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) return pagesIn(path);
        return entry.name === 'index.html'
          ? [path.slice(root.length).replace(/index\.html$/, '') || '/']
          : [];
      }),
    )
  ).flat();
}
const paths = (await pagesIn(root)).sort();
try {
  for (const [engine, type] of Object.entries(engines)) {
    const browser = await type.launch(options);
    try {
      for (const width of [390, 768, 1440]) {
        const context = await browser.newContext({
          viewport: { width, height: 900 },
          reducedMotion: 'reduce',
          deviceScaleFactor: 2,
        });
        const page = await context.newPage();
        await page.route('**/*', (route) =>
          route.request().url().startsWith(origin) ? route.continue() : route.abort(),
        );
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => {
          if (message.type() === 'error' && !message.text().includes('net::ERR_FAILED'))
            errors.push(message.text());
        });
        page.on('response', (response) => {
          if (response.url().startsWith(origin) && response.status() >= 400)
            errors.push(`HTTP ${response.status()} ${response.url()}`);
        });
        for (const path of paths) {
          const label = `${engine} ${width} ${path}`;
          const response = await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
          check(response?.status() === 200, `${label}: response ${response?.status()}`);
          const metrics = await page.evaluate(async () => {
            const images = [...document.images].filter((img) => img.getAttribute('src'));
            for (const img of images) img.loading = 'eager';
            await Promise.all(images.map((img) => img.decode().catch(() => {})));
            await document.fonts.ready;
            return {
              failedFonts: [...document.fonts].filter((f) => f.status === 'error').map((f) => f.family),
              portrait: document.querySelector('.disc img')?.currentSrc,
              icons: [...document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')].map(
                (icon) => icon.href,
              ),
              overflow: document.documentElement.scrollWidth - innerWidth,
              broken: images.filter((img) => !img.naturalWidth).map((img) => img.currentSrc || img.src),
              canonical: document.querySelector('link[rel="canonical"]')?.href,
              ogImage: document.querySelector('meta[property="og:image"]')?.content,
              ogWidth: document.querySelector('meta[property="og:image:width"]')?.content,
              ogHeight: document.querySelector('meta[property="og:image:height"]')?.content,
              ogAlt: document.querySelector('meta[property="og:image:alt"]')?.content,
              twitterAlt: document.querySelector('meta[name="twitter:image:alt"]')?.content,
              twitterImage: document.querySelector('meta[name="twitter:image"]')?.content,
            };
          });
          check(metrics.overflow <= 1, `${label}: ${metrics.overflow}px horizontal overflow`);
          check(metrics.broken.length === 0, `${label}: broken images ${metrics.broken.join(', ')}`);
          check(!metrics.failedFonts.length, `${label}: failed fonts ${metrics.failedFonts.join(', ')}`);
          check(
            metrics.icons.length === 5 && metrics.icons.every((url) => /\?v=[a-f0-9]{12}$/.test(url)),
            `${label}: versioned site icons`,
          );
          if (path === '/' || path === '/about/') {
            check(
              /\/portrait-\d+\.webp\?v=[a-f0-9]{12}$/.test(metrics.portrait),
              `${label}: responsive portrait`,
            );
          }
          check(metrics.canonical === `https://www.andrewtryder.com${path}`, `${label}: canonical URL`);
          if (path === '/projects/muni-monitor/') {
            const flow = await page.locator('.architecture-flow').evaluate((diagram) => {
              const steps = [...diagram.children].map((step) => step.getBoundingClientRect());
              return {
                count: steps.length,
                stacked: steps.every((s, i) => !i || s.top > steps[i - 1].bottom),
                horizontal: steps.every((s, i) => !i || s.left > steps[i - 1].right),
                fits: diagram.scrollWidth <= diagram.clientWidth,
              };
            });
            check(
              flow.count === 5 && flow.fits && (width <= 768 ? flow.stacked : flow.horizontal),
              `${label}: all five diagram stages fit in reading order`,
            );
          }
          if (width <= 768) {
            const smallLinks = await page
              .locator('.story .inline, .work .row .inline, .study .back a, .study .path a, .results .end a')
              .evaluateAll((links) =>
                links
                  .filter((link) => link.offsetWidth && (link.offsetWidth < 44 || link.offsetHeight < 44))
                  .map((link) => link.textContent.trim()),
              );
            check(!smallLinks.length, `${label}: undersized tap targets: ${smallLinks.join(', ')}`);
          }
          check(
            metrics.ogImage === `https://www.andrewtryder.com${cardPath}?v=${cardVersion}` &&
              metrics.twitterImage === metrics.ogImage &&
              metrics.ogWidth === '1200' &&
              metrics.ogHeight === '630' &&
              !!metrics.ogAlt &&
              metrics.twitterAlt === metrics.ogAlt,
            `${label}: sharing metadata`,
          );
          if (engine === 'chromium' && (width === 390 || width === 1440)) {
            await page.addScriptTag({ content: axe });
            const results = await page.evaluate(async () =>
              (
                await axe.run(document, {
                  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
                })
              ).violations.map(
                ({ id, nodes }) => `${id}: ${nodes.map((n) => n.target.join(' ')).join(', ')}`,
              ),
            );
            check(!results.length, `${label}: accessibility ${results.join('; ')}`);
          }
        }
        await page.goto(origin + '/creative/', { waitUntil: 'domcontentloaded' });
        const candidates = await page.evaluate(async () => {
          const sources = [...document.querySelectorAll('.photo-grid source[srcset]')].flatMap((source) =>
            source.srcset.split(',').map((entry) => entry.trim().split(/\s+/)),
          );
          return Promise.all(
            sources.map(async ([src, descriptor]) => {
              const image = new Image();
              image.src = src;
              await image.decode();
              return { src, width: image.naturalWidth, declared: Number.parseInt(descriptor, 10) };
            }),
          );
        });
        check(
          candidates.length > 0 && candidates.every((item) => item.width === item.declared),
          `${engine} ${width}: srcset widths ${JSON.stringify(candidates.filter((item) => item.width !== item.declared))}`,
        );
        const lightboxDimensions = await page.locator('[data-photo-lightbox]').evaluateAll(async (buttons) =>
          Promise.all(
            buttons.map(async (button) => {
              const image = new Image();
              image.src = button.href;
              await image.decode();
              return (
                image.naturalWidth === Number(button.querySelector('img').getAttribute('width')) &&
                image.naturalHeight === Number(button.querySelector('img').getAttribute('height'))
              );
            }),
          ),
        );
        check(
          lightboxDimensions.length > 0 && lightboxDimensions.every(Boolean),
          `${engine} ${width}: lightbox intrinsic dimensions`,
        );
        const selected = await page
          .locator('.photo-grid img')
          .first()
          .evaluate(async (img) => {
            await img.decode();
            const actual = new Image();
            actual.src = img.currentSrc;
            await actual.decode();
            return {
              width: actual.naturalWidth,
              needed: Math.min(1024, img.getBoundingClientRect().width * devicePixelRatio),
            };
          });
        check(
          selected.width >= selected.needed,
          `${engine} ${width}: selected photography source is too small for 2x display`,
        );
        const firstPhoto = page.locator('[data-photo-lightbox]').first();
        await firstPhoto.click();
        check(
          await page.locator('#viewer').evaluate((dialog) => dialog.open),
          `${engine} ${width}: lightbox opens`,
        );
        check(
          await page.locator('#viewer .stage img').evaluate((img) => {
            const stage = img.parentElement.getBoundingClientRect();
            const photo = img.getBoundingClientRect();
            return (
              Math.abs(photo.height - stage.height) < 1 &&
              getComputedStyle(img).backgroundColor === 'rgba(0, 0, 0, 0)'
            );
          }),
          `${engine} ${width}: full-height photo viewer with a transparent image background`,
        );
        await page.keyboard.press('ArrowRight');
        check(
          (await page.locator('#position').innerText()) === '2 of ' + lightboxDimensions.length,
          'Gallery next',
        );
        await page.keyboard.press('Escape');
        await page.locator('#viewer').waitFor({ state: 'hidden' });
        check(
          !(await page.locator('#viewer').evaluate((dialog) => dialog.open)),
          `${engine} ${width}: lightbox closes`,
        );
        check(
          await firstPhoto.evaluate((node) => document.activeElement === node),
          `${engine} ${width}: lightbox returns focus`,
        );
        await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
        await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
        check(
          await page.evaluate(() => document.activeElement?.getAttribute('href') === '#main-content'),
          `${engine} ${width}: skip link keyboard focus`,
        );
        check(
          await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches),
          `${engine} ${width}: reduced motion`,
        );
        if (width <= 768) {
          await page.locator('.navbtn').click();
          check(await page.locator('#site-menu').isVisible(), `${engine} ${width}: mobile menu opens`);
          check(
            await page
              .locator('#site-menu a')
              .first()
              .evaluate((el) => el === document.activeElement),
            'Menu receives focus',
          );
          await page.keyboard.press('Escape');
          check(
            await page.locator('.navbtn').evaluate((el) => el === document.activeElement),
            'Menu returns focus',
          );
          check(!(await page.locator('#site-menu').isVisible()), `${engine} ${width}: mobile menu closes`);
        }
        check(!errors.length, `${engine} ${width}: JavaScript errors: ${errors.join('; ')}`);
        console.log(`${engine} ${width}: checked ${paths.length} pages and interactions`);
        await context.close();
      }
    } finally {
      await browser.close();
    }
  }
  // A second Chromium pass checks document links and text enlargement. The
  // site is static, so each unique destination only needs to be fetched once.
  const browser = await chromium.launch(options);
  try {
    const context = await browser.newContext({
      viewport: { width: 320, height: 900 },
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const page = await context.newPage();
    await page.route('**/*', (route) =>
      route.request().url().startsWith(origin) ? route.continue() : route.abort(),
    );
    await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
    const linkAudit = await page.evaluate(async (paths) => {
      const documents = new Map();
      for (const path of paths) {
        const response = await fetch(path);
        documents.set(path, new DOMParser().parseFromString(await response.text(), 'text/html'));
      }
      const errors = [];
      let checked = 0;
      for (const [path, doc] of documents) {
        for (const link of doc.querySelectorAll('a[href]')) {
          const target = new URL(link.getAttribute('href'), location.origin + path);
          if (target.origin !== location.origin && target.origin !== 'https://www.andrewtryder.com') continue;
          if (target.pathname.startsWith('/assets/') || target.pathname === '/blog/feed.xml') {
            checked++;
            if (!(await fetch(target.pathname)).ok) errors.push(path + ': missing ' + target.pathname);
            continue;
          }
          const targetPath = target.pathname.endsWith('/') ? target.pathname : target.pathname + '/';
          const targetDoc = documents.get(targetPath);
          checked += 1;
          if (!targetDoc) errors.push(`${path}: missing ${target.pathname}`);
          else if (target.hash && !targetDoc.getElementById(decodeURIComponent(target.hash.slice(1))))
            errors.push(`${path}: missing ${target.pathname}${target.hash}`);
        }
      }
      return { checked, errors };
    }, paths);
    check(!linkAudit.errors.length, `Internal links: ${linkAudit.errors.join('; ')}`);
    console.log(`Checked ${linkAudit.checked} internal links and anchors`);
    await page.emulateMedia({ media: 'print' });
    for (const path of paths.filter((url) => url.startsWith('/blog/'))) {
      await page.goto(origin + path);
      if (!(await page.locator('.reader').count())) continue;
      const controls = page.locator(
        '.skip, header, footer, .contact, .crumbs, .reading aside, .copy-code, .after',
      );
      check(
        (await page.locator('.print-source').isVisible()) &&
          (await controls.evaluateAll((items) => items.every((item) => !item.getClientRects().length))),
        `Print layout ${path}: article source visible and screen controls hidden`,
      );
    }
    await page.emulateMedia({ media: 'screen' });
    for (const path of paths) {
      await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
      await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      check(overflow <= 1, `Text enlargement ${path}: ${overflow}px horizontal overflow`);
    }
    await page.goto(origin + '/contact/', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-copy-email]').click();
    check(
      (await page.evaluate(() => navigator.clipboard.readText())) === 'atr@andrewtryder.com',
      'Contact email copying',
    );
    await page.goto(origin + '/projects/', { waitUntil: 'domcontentloaded' });
    check(
      await page
        .locator('.project')
        .first()
        .evaluate(
          (item) =>
            !!(
              item.querySelector('.copy p').compareDocumentPosition(item.querySelector('.project-links')) &
              Node.DOCUMENT_POSITION_FOLLOWING
            ),
        ),
      'Project actions follow descriptions',
    );
    await page.goto(origin + '/creative/', { waitUntil: 'domcontentloaded' });
    check(
      await page.evaluate(
        () =>
          !!(
            document.querySelector('.hero-photo').compareDocumentPosition(document.querySelector('.field')) &
            Node.DOCUMENT_POSITION_FOLLOWING
          ),
      ),
      'Photography gallery precedes narrative',
    );
    await page.goto(origin + '/projects/#home-assistant');
    check(await page.locator('[data-id="home-automation"]').isVisible(), 'Legacy Home Assistant link');
    await page.locator('#query').fill('heating oil');
    check(
      (await page.locator('#nh-fuel-watch').isVisible()) &&
        (await page.locator('#ha-smart-oil-gauge').isVisible()),
      'Directory search across categories',
    );
    await page.locator('#query').fill('zz-no-matching-project');
    check(await page.locator('#empty').isVisible(), 'Directory offers search recovery');
    await page.locator('.suggestions button').first().click();
    check((await page.locator('.project:visible').count()) > 0, 'Suggested search returns results');
    await page.locator('#query').fill('zz-no-matching-project');
    await page.locator('#reset').click();
    check(
      (await page.locator('.project:visible').count()) === (await page.locator('.project').count()),
      'Directory reset shows all projects',
    );
    await page.goto(origin + '/404.htm');
    check(await page.locator('.lost a[href="/"]').isVisible(), '404 has a route home');
    await page.goto(origin + '/blog/archive/');
    const firstTitle = await page.locator('.listing h3').first().innerText();
    await page.locator('[name=q]').fill(firstTitle);
    check(await page.locator('.listing').first().isVisible(), 'Archive finds the first article');
    await page.locator('[name=q]').fill('no-such-post-in-the-archive');
    check((await page.locator('.listing:visible').count()) === 0, 'Empty archive search');
    await page.goto(origin + '/');
    check((await page.locator('html').getAttribute('data-theme')) === 'light', 'Light is the default');
    check(
      (await page.locator('#writing time').count()) ===
        Math.min(
          3,
          await page.evaluate(
            async () =>
              new DOMParser()
                .parseFromString(await (await fetch('/blog/feed.xml')).text(), 'text/xml')
                .querySelectorAll('item').length,
          ),
        ),
      'Latest writing count',
    );
    await page.locator('.case .preview').first().click();
    const preview = page.locator('dialog[open]');
    check(
      (await preview.isVisible()) &&
        (await preview.locator('.primary').getAttribute('href')) ===
          (await page.locator('.case .preview').first().getAttribute('href')),
      'Preview leads to project page',
    );
    await page.keyboard.press('Escape');
    check(
      await page
        .locator('.case .preview')
        .first()
        .evaluate((link) => link === document.activeElement),
      'Project preview returns focus',
    );
    await page.locator('.mode').click();
    await page.goto(origin + '/about/');
    check(
      (await page.locator('html').getAttribute('data-theme')) === 'dark',
      'Theme preference survives navigation',
    );
    console.log(`Checked 200% root text size on ${paths.length} pages, clipboard, and mobile content order`);
    await context.close();
  } finally {
    await browser.close();
  }
} finally {
  server.close();
}
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n${failures.join('\n')}`);
  process.exitCode = 1;
} else console.log('\nAll release checks passed.');
