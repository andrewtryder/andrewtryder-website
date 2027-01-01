// Reusable local release checks. Run `npm run build` first and install the
// Playwright browsers with `npx playwright install chromium firefox webkit`.
import { chromium, firefox, webkit } from 'playwright';
import { createServer } from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
const axe = await readFile(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const server = createServer(async (req, res) => {
  try {
    const path = resolve(root, `.${decodeURIComponent(new URL(req.url, 'http://localhost').pathname)}`);
    if (path !== root && !path.startsWith(root + sep)) throw new Error('Invalid path');
    const file = (await stat(path)).isDirectory() ? join(path, 'index.html') : path;
    res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch { res.writeHead(404).end(); }
});
await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
const origin = `http://127.0.0.1:${server.address().port}`;
const failures = [];
const check = (condition, description) => { if (!condition) failures.push(description); };
async function pagesIn(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return pagesIn(path);
    return entry.name === 'index.html' ? [path.slice(root.length).replace(/index\.html$/, '') || '/'] : [];
  }))).flat();
}
const paths = (await pagesIn(root)).sort();
try {
  for (const [engine, type] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await type.launch({ headless: true });
    try {
      for (const width of [390, 768, 1440]) {
        const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', deviceScaleFactor: 2 });
        const page = await context.newPage();
        await page.route('**/*', (route) => route.request().url().startsWith(origin) ? route.continue() : route.abort());
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => {
          if (message.type() === 'error' && !message.text().includes('net::ERR_FAILED')) errors.push(message.text());
        });
        page.on('response', (response) => {
          if (response.url().startsWith(origin) && response.status() >= 400) errors.push(`HTTP ${response.status()} ${response.url()}`);
        });
        for (const path of paths) {
          const label = `${engine} ${width} ${path}`;
          const response = await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
          check(response?.status() === 200, `${label}: response ${response?.status()}`);
          const metrics = await page.evaluate(async () => {
            const images = [...document.images].filter((img) => img.getAttribute('src'));
            for (const img of images) img.loading = 'eager';
            await Promise.all(images.map((img) => img.decode().catch(() => {})));
            return {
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
          check(metrics.canonical === `https://www.andrewtryder.com${path}`, `${label}: canonical URL`);
          const ogUrl = metrics.ogImage?.startsWith('https://www.andrewtryder.com/')
            ? origin + metrics.ogImage.slice('https://www.andrewtryder.com'.length)
            : null;
          const ogDimensions = ogUrl
            ? await page.evaluate(async (url) => {
                const img = new Image();
                img.src = url;
                try {
                  await img.decode();
                  return { width: String(img.naturalWidth), height: String(img.naturalHeight) };
                } catch {
                  return null;
                }
              }, ogUrl)
            : null;
          check(
            !!ogDimensions &&
              metrics.twitterImage === metrics.ogImage &&
              metrics.ogWidth === ogDimensions.width &&
              metrics.ogHeight === ogDimensions.height &&
              !!metrics.ogAlt &&
              metrics.twitterAlt === metrics.ogAlt,
            `${label}: sharing metadata`,
          );
          if (engine === 'chromium' && (width === 390 || width === 1440)) {
            await page.addScriptTag({ content: axe });
            const results = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations.map(({ id, nodes }) => `${id}: ${nodes.map((n) => n.target.join(' ')).join(', ')}`));
            check(!results.length, `${label}: accessibility ${results.join('; ')}`);
          }
        }
        await page.goto(origin + '/creative/', { waitUntil: 'domcontentloaded' });
        const candidates = await page.evaluate(async () => {
          const sources = [...document.querySelectorAll('.photo-grid source[srcset]')].flatMap((source) => source.srcset.split(',').map((entry) => entry.trim().split(/\s+/)));
          return Promise.all(sources.map(async ([src, descriptor]) => {
            const image = new Image(); image.src = src; await image.decode();
            return { src, width: image.naturalWidth, declared: Number.parseInt(descriptor, 10) };
          }));
        });
        check(candidates.every((item) => item.width === item.declared), `${engine} ${width}: srcset widths ${JSON.stringify(candidates.filter((item) => item.width !== item.declared))}`);
        const lightboxDimensions = await page.locator('[data-photo-lightbox]').evaluateAll(async (buttons) => Promise.all(buttons.map(async (button) => {
          const image = new Image(); image.src = button.dataset.photoJpg; await image.decode();
          return image.naturalWidth === Number(button.dataset.photoWidth) && image.naturalHeight === Number(button.dataset.photoHeight);
        })));
        check(lightboxDimensions.every(Boolean), `${engine} ${width}: lightbox intrinsic dimensions`);
        const selected = await page.locator('.photo-grid img').first().evaluate(async (img) => {
          await img.decode();
          const actual = new Image(); actual.src = img.currentSrc; await actual.decode();
          return { width: actual.naturalWidth, needed: Math.min(1024, img.getBoundingClientRect().width * devicePixelRatio) };
        });
        check(selected.width >= selected.needed, `${engine} ${width}: selected photography source is too small for 2x display`);
        const firstPhoto = page.locator('[data-photo-lightbox]').first();
        await firstPhoto.click();
        check(await page.locator('#modal-photo-lightbox').evaluate((dialog) => dialog.open), `${engine} ${width}: lightbox opens`);
        await page.keyboard.press('Escape');
        check(!await page.locator('#modal-photo-lightbox').evaluate((dialog) => dialog.open), `${engine} ${width}: lightbox closes`);
        check(await firstPhoto.evaluate((node) => document.activeElement === node), `${engine} ${width}: lightbox returns focus`);
        await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
        await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
        check(await page.evaluate(() => document.activeElement?.getAttribute('href') === '#main-content'), `${engine} ${width}: skip link keyboard focus`);
        check(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), `${engine} ${width}: reduced motion`);
        if (width < 768) {
          await page.locator('.nav-toggle').click();
          check(await page.locator('#site-menu').isVisible(), `${engine} ${width}: mobile menu opens`);
          await page.keyboard.press('Escape');
          check(!await page.locator('#site-menu').isVisible(), `${engine} ${width}: mobile menu closes`);
        }
        check(!errors.length, `${engine} ${width}: JavaScript errors: ${errors.join('; ')}`);
        console.log(`${engine} ${width}: checked ${paths.length} pages and interactions`);
        await context.close();
      }
    } finally { await browser.close(); }
  }
  // A second Chromium pass checks document links and text enlargement. The
  // site is static, so each unique destination only needs to be fetched once.
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 320, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
    const page = await context.newPage();
    await page.route('**/*', (route) => route.request().url().startsWith(origin) ? route.continue() : route.abort());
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
          const targetPath = target.pathname.endsWith('/') ? target.pathname : target.pathname + '/';
          const targetDoc = documents.get(targetPath);
          checked += 1;
          if (!targetDoc) errors.push(`${path}: missing ${target.pathname}`);
          else if (target.hash && !targetDoc.getElementById(decodeURIComponent(target.hash.slice(1)))) errors.push(`${path}: missing ${target.pathname}${target.hash}`);
        }
      }
      return { checked, errors };
    }, paths);
    check(!linkAudit.errors.length, `Internal links: ${linkAudit.errors.join('; ')}`);
    console.log(`Checked ${linkAudit.checked} internal links and anchors`);
    for (const path of paths) {
      await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
      await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      check(overflow <= 1, `Text enlargement ${path}: ${overflow}px horizontal overflow`);
    }
    await page.goto(origin + '/contact/', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-copy-email]').click();
    check(await page.evaluate(() => navigator.clipboard.readText()) === 'atr@andrewtryder.com', 'Contact email copying');
    await page.goto(origin + '/projects/', { waitUntil: 'domcontentloaded' });
    check(await page.locator('.directory-item').first().evaluate((item) => !!(item.querySelector('.directory-item-desc').compareDocumentPosition(item.querySelector('.directory-item-links')) & Node.DOCUMENT_POSITION_FOLLOWING)), 'Project actions follow descriptions');
    await page.goto(origin + '/creative/', { waitUntil: 'domcontentloaded' });
    check(await page.evaluate(() => !!(document.querySelector('.prose-section').compareDocumentPosition(document.querySelector('.photo-gallery')) & Node.DOCUMENT_POSITION_FOLLOWING)), 'Photography narrative precedes gallery');
    check(await page.evaluate(() => !!(document.querySelector('.photo-gallery').compareDocumentPosition(document.querySelector('.photo-archive')) & Node.DOCUMENT_POSITION_FOLLOWING)), 'Photography gallery precedes archive');
    console.log(`Checked 200% root text size on ${paths.length} pages, clipboard, and mobile content order`);
    await context.close();
  } finally { await browser.close(); }
} finally { server.close(); }
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n${failures.join('\n')}`);
  process.exitCode = 1;
} else console.log('\nAll release checks passed.');
