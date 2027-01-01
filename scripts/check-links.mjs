// Fast zero-dependency internal link, asset, and hash-anchor checker for dist/.
// Usage: node scripts/check-links.mjs (after npm run build)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const SITE_ORIGIN = 'https://www.andrewtryder.com';

const SKIP_SCHEMES = /^(?:mailto:|tel:|data:|javascript:|blob:)/i;

function decodeBasicEntities(value) {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&apos;', "'");
}

function findHtmlFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findHtmlFiles(fullPath));
    } else if (entry.isFile() && /\.html?$/i.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

function stripComments(html) {
  return html.replace(/<!--[\s\S]*?-->/g, '');
}

function extractIds(html) {
  const ids = new Set();
  const re = /<[a-zA-Z][^>]*?\s(?:id)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match;
  while ((match = re.exec(html)) !== null) {
    const raw = match[1] ?? match[2] ?? match[3] ?? '';
    if (raw) ids.add(decodeBasicEntities(raw));
  }
  return ids;
}

function extractRefs(html) {
  const refs = [];
  const tagRe = /<[a-zA-Z][^>]*>/g;
  const attrRe = /(?:^|\s)(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi;
  let tagMatch;
  while ((tagMatch = tagRe.exec(html)) !== null) {
    const tag = tagMatch[0];
    if (tag.startsWith('</')) continue;
    let attrMatch;
    attrRe.lastIndex = 0;
    while ((attrMatch = attrRe.exec(tag)) !== null) {
      const attr = attrMatch[1].toLowerCase();
      const raw = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? '';
      refs.push({ attr, value: decodeBasicEntities(raw.trim()) });
    }
  }
  return refs;
}

function filePathToUrlPath(filePath) {
  const rel = relative(dist, filePath).split(sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`;
  return `/${rel}`;
}

function resolveDistFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return { ok: false, reason: 'invalid URL encoding' };
  }
  const normalized = decoded.startsWith('/') ? `.${decoded}` : `./${decoded}`;
  const candidate = resolve(dist, normalized);
  if (candidate !== dist && !candidate.startsWith(dist + sep)) {
    return { ok: false, reason: 'path escapes dist/' };
  }
  if (!existsSync(candidate)) {
    return { ok: false, reason: 'file not found' };
  }
  const info = statSync(candidate);
  if (info.isDirectory()) {
    const indexFile = join(candidate, 'index.html');
    if (existsSync(indexFile) && statSync(indexFile).isFile()) {
      return { ok: true, file: indexFile };
    }
    return { ok: false, reason: 'directory missing index.html' };
  }
  if (info.isFile()) {
    return { ok: true, file: candidate };
  }
  return { ok: false, reason: 'not a file' };
}

function main() {
  if (!existsSync(dist)) {
    throw new Error(`dist directory not found at ${dist} (run npm run build first)`);
  }

  const htmlFiles = findHtmlFiles(dist);
  const idsByFile = new Map();
  const refsByFile = new Map();

  for (const file of htmlFiles) {
    const cleaned = stripComments(readFileSync(file, 'utf8'));
    idsByFile.set(file, extractIds(cleaned));
    refsByFile.set(file, extractRefs(cleaned));
  }

  const errors = [];
  let checked = 0;

  for (const file of htmlFiles) {
    const sourceRel = relative(dist, file).split(sep).join('/');
    const baseUrl = new URL(filePathToUrlPath(file), SITE_ORIGIN);
    const refs = refsByFile.get(file);

    for (const { attr, value } of refs) {
      if (!value || SKIP_SCHEMES.test(value)) continue;

      let target;
      try {
        target = new URL(value, baseUrl);
      } catch {
        errors.push(`${sourceRel}: invalid ${attr}="${value}"`);
        continue;
      }

      if (target.protocol !== 'http:' && target.protocol !== 'https:') continue;
      if (target.origin !== SITE_ORIGIN) continue;

      checked += 1;
      const resolved = resolveDistFile(target.pathname);
      if (!resolved.ok) {
        errors.push(`${sourceRel}: broken ${attr}="${value}" (${resolved.reason})`);
        continue;
      }

      if (target.hash) {
        let anchor;
        try {
          anchor = decodeURIComponent(target.hash.slice(1));
        } catch {
          errors.push(`${sourceRel}: invalid hash in ${attr}="${value}"`);
          continue;
        }
        if (anchor && /\.html?$/i.test(resolved.file)) {
          const ids = idsByFile.get(resolved.file);
          if (!ids || !ids.has(anchor)) {
            errors.push(`${sourceRel}: missing anchor ${attr}="${value}" (#${anchor} not found in ${relative(dist, resolved.file).split(sep).join('/')})`);
          }
        }
      }
    }
  }

  if (errors.length > 0) {
    console.error(`Internal link check failed with ${errors.length} error(s):\n${errors.join('\n')}`);
    process.exitCode = 1;
    return;
  }

  console.log(`Checked ${checked} internal link(s) and asset(s) across ${htmlFiles.length} HTML file(s). No broken links found.`);
}

try {
  main();
} catch (error) {
  console.error(`Internal link check failed: ${error.message}`);
  process.exitCode = 1;
}
