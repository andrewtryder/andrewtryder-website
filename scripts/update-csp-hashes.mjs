// Regenerates the Content-Security-Policy hashes for the deployed HTML.
// Usage: node scripts/update-csp-hashes.mjs (after npm run build)
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'dist');
const configPath = join(root, 'staticwebapp.config.json');

const jsTypes = new Set([
  'application/ecmascript', 'application/javascript', 'application/x-ecmascript',
  'application/x-javascript', 'text/ecmascript', 'text/javascript',
  'text/javascript1.0', 'text/javascript1.1', 'text/javascript1.2',
  'text/javascript1.3', 'text/javascript1.4', 'text/javascript1.5',
  'text/jscript', 'text/livescript', 'text/x-ecmascript', 'text/x-javascript',
]);

const namedEntities = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0',
  copy: '\u00a9', reg: '\u00ae', mdash: '\u2014', ndash: '\u2013',
};

const windows1252 = [
  0x20ac, 0x81, 0x201a, 0x192, 0x201e, 0x2026, 0x2020, 0x2021,
  0x2c6, 0x2030, 0x160, 0x2039, 0x152, 0x8d, 0x17d, 0x8f,
  0x90, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014,
  0x2dc, 0x2122, 0x161, 0x203a, 0x153, 0x9d, 0x17e, 0x178,
];

const isSpace = (c) => c === ' ' || c === '\t' || c === '\n' || c === '\f' || c === '\r';
const asciiLower = (s) => s.replace(/[A-Z]/g, (c) => c.toLowerCase());

function numeric(code) {
  if (code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) return '\uFFFD';
  if (code >= 0x80 && code <= 0x9f) return String.fromCodePoint(windows1252[code - 0x80]);
  return String.fromCodePoint(code);
}

// Script and style bodies are raw text; only attribute values decode entities.
function decodeAttribute(value) {
  return value.replace(/&(#[xX][0-9a-fA-F]+;?|#[0-9]+;?|[a-zA-Z][a-zA-Z0-9]*;?)/g, (match, entity, offset) => {
    if (entity[0] === '#') {
      const digits = entity.slice(1).replace(/;$/, '');
      return numeric(digits[0] === 'x' || digits[0] === 'X'
        ? parseInt(digits.slice(1), 16)
        : parseInt(digits, 10));
    }
    const semicolon = entity.endsWith(';');
    const name = semicolon ? entity.slice(0, -1) : entity;
    if (semicolon && Object.hasOwn(namedEntities, name)) return namedEntities[name];

    // Legacy named entities are also recognized without a semicolon in some cases.
    for (const legacy of ['amp', 'lt', 'gt', 'quot', 'nbsp', 'copy', 'reg']) {
      if (!entity.startsWith(legacy)) continue;
      const rest = entity.slice(legacy.length);
      const next = rest ? rest[0] : value[offset + match.length];
      if (next === '=' || (next && /[a-zA-Z0-9]/.test(next))) break;
      return namedEntities[legacy] + rest;
    }
    if (semicolon) {
      throw new Error('Unsupported HTML entity ' + match + ' in a style or script attribute. Use the literal character or a numeric entity instead.');
    }
    return match;
  });
}

const rawText = new Set(['script', 'style', 'textarea', 'title', 'xmp', 'iframe', 'noembed', 'noframes', 'noscript']);

function hash(text) {
  return "'sha256-" + createHash('sha256').update(text, 'utf8').digest('base64') + "'";
}

function scanHtml(buffer, result) {
  // Match the browser's UTF-8 decoding and HTML input preprocessing.
  const html = new TextDecoder('utf-8').decode(buffer)
    .replace(/\r\n?/g, '\n')
    .replaceAll('\0', '\uFFFD');

  let i = 0;
  let templateDepth = 0;
  let foreignDepth = 0;

  function readTag(start) {
    let p = start;
    while (p < html.length && !isSpace(html[p]) && html[p] !== '/' && html[p] !== '>') p++;
    const name = asciiLower(html.slice(start, p));
    const attrs = new Map();
    let selfClosing = false;
    while (p < html.length) {
      while (p < html.length && (isSpace(html[p]) || html[p] === '/')) {
        selfClosing = html[p] === '/';
        p++;
      }
      if (p >= html.length) break;
      if (html[p] === '>') {
        return { name, attrs, selfClosing, end: p + 1 };
      }
      selfClosing = false;
      const attrStart = p++;
      while (p < html.length && !isSpace(html[p]) && html[p] !== '/' && html[p] !== '=' && html[p] !== '>') p++;
      const attr = asciiLower(html.slice(attrStart, p));
      while (p < html.length && isSpace(html[p])) p++;
      let value = '';
      if (html[p] === '=') {
        p++;
        while (p < html.length && isSpace(html[p])) p++;
        const quote = html[p];
        if (quote === '"' || quote === "'") {
          const end = html.indexOf(quote, p + 1);
          if (end < 0) throw new Error('Unterminated attribute in <' + name + '>');
          value = html.slice(p + 1, end);
          p = end + 1;
        } else {
          const begin = p;
          while (p < html.length && !isSpace(html[p]) && html[p] !== '>') p++;
          value = html.slice(begin, p);
        }
      }
      if (!attrs.has(attr)) attrs.set(attr, value);
    }
    throw new Error('Unterminated tag <' + name + '>');
  }

  while (i < html.length) {
    const start = html.indexOf('<', i);
    if (start < 0) break;
    i = start;

    if (html.startsWith('<!--', i)) {
      if (html.startsWith('<!-->', i)) { i += 5; continue; }
      if (html.startsWith('<!--->', i)) { i += 6; continue; }
      const end = /--!?>/g;
      end.lastIndex = i + 4;
      const match = end.exec(html);
      i = match ? end.lastIndex : html.length;
      continue;
    }
    if (foreignDepth > 0 && html.startsWith('<![CDATA[', i)) {
      const end = html.indexOf(']]>', i + 9);
      i = end < 0 ? html.length : end + 3;
      continue;
    }
    if (html[i + 1] === '!' || html[i + 1] === '?') {
      const end = html.indexOf('>', i + 2);
      i = end < 0 ? html.length : end + 1;
      continue;
    }

    const closing = html[i + 1] === '/';
    const nameStart = i + (closing ? 2 : 1);
    if (!/[a-zA-Z]/.test(html[nameStart] || '')) {
      if (closing) {
        const end = html.indexOf('>', nameStart);
        i = end < 0 ? html.length : end + 1;
      } else {
        i++;
      }
      continue;
    }

    const tag = readTag(nameStart);
    i = tag.end;

    if (closing) {
      if (tag.name === 'template' && templateDepth > 0) templateDepth--;
      if ((tag.name === 'svg' || tag.name === 'math') && foreignDepth > 0) foreignDepth--;
      continue;
    }

    if (tag.name === 'template') templateDepth++;

    const foreign = foreignDepth > 0 || tag.name === 'svg' || tag.name === 'math';
    if ((tag.name === 'svg' || tag.name === 'math') && !tag.selfClosing) foreignDepth++;

    if (templateDepth === 0 && tag.attrs.has('style')) {
      const style = decodeAttribute(tag.attrs.get('style'));
      if (style.length) result.styleAttrs.add(hash(style));
    }

    if (tag.name === 'plaintext') break;

    const isRaw = foreign ? ['script', 'style'].includes(tag.name) : rawText.has(tag.name);
    if (isRaw && !(foreign && tag.selfClosing)) {
      const close = new RegExp('</' + tag.name + '(?=[\\t\\n\\f\\r />]|$)', 'ig');
      close.lastIndex = i;
      const match = close.exec(html);
      const bodyEnd = match ? match.index : html.length;
      const body = html.slice(i, bodyEnd);

      if (templateDepth === 0 && body.length > 0) {
        if (tag.name === 'style') {
          result.styles.add(hash(body));
        } else if (tag.name === 'script' && !tag.attrs.has('src')) {
          let type;
          if (tag.attrs.has('type')) {
            type = asciiLower(tag.attrs.get('type'));
          } else if (tag.attrs.get('language')) {
            type = 'text/' + asciiLower(tag.attrs.get('language'));
          } else {
            type = '';
          }
          // JSON-LD and other data blocks are not executed and need no CSP hash.
          if (type === '' || type === 'module' || type === 'importmap' ||
              type === 'speculationrules' || jsTypes.has(type)) {
            result.scripts.add(hash(body));
          }
        }
      }
      if (!match) {
        i = html.length;
      } else {
        i = readTag(bodyEnd + 2).end;
      }
    }
  }
}

const hashPattern = /^'(?:sha256|sha384|sha512)-[A-Za-z0-9+/_-]+={0,2}'$/i;

function updatePolicy(csp, found) {
  const parts = csp.split(';').map((text) => {
    const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
    const tokens = match[2] ? match[2].split(/\s+/) : [];
    return {
      original: text,
      before: match[1],
      after: match[3],
      name: tokens.length ? asciiLower(tokens[0]) : '',
      tokens,
      changed: false,
    };
  });
  const directives = new Map();
  for (const part of parts) {
    if (part.name && !directives.has(part.name)) directives.set(part.name, part);
  }

  const isHash = (token) => hashPattern.test(token);
  const fallback = (names) => names.map((name) => directives.get(name)).find(Boolean);

  const groups = new Map();
  function add(part, hashes, unsafeHashes = false) {
    if (!part) return;
    if (!groups.has(part)) groups.set(part, { hashes: new Set(), unsafeHashes: false });
    const group = groups.get(part);
    for (const h of hashes) group.hashes.add(h);
    group.unsafeHashes ||= unsafeHashes;
  }

  // Prefer the most specific directive that browsers use for each element type.
  function elementTarget(specific, primary, hashes) {
    if (directives.has(specific)) {
      if (directives.has(primary)) {
        // Keep primary-directive hashes only if another category still needs them.
        add(directives.get(primary), []);
      }
      return directives.get(specific);
    }
    if (directives.has(primary)) return directives.get(primary);
    if (hashes.size === 0) return null;
    const base = directives.get('default-src');
    const sources = base ? base.tokens.slice(1).filter((t) => !isHash(t) && t !== "'unsafe-hashes'") : [];
    const part = { original: '', before: ' ', after: '', name: primary, tokens: [primary, ...sources], changed: true };
    const insertAt = parts.length && !parts[parts.length - 1].name ? parts.length - 1 : parts.length;
    parts.splice(insertAt, 0, part);
    directives.set(primary, part);
    return part;
  }

  add(elementTarget('script-src-elem', 'script-src', found.scripts), found.scripts);
  add(elementTarget('style-src-elem', 'style-src', found.styles), found.styles);

  let attrTarget = directives.get('style-src-attr');
  if (!attrTarget && found.styleAttrs.size > 0) {
    const base = fallback(['style-src', 'default-src']);
    const baseSources = base
      ? base.tokens.slice(1).filter((t) => !isHash(t) && t !== "'unsafe-hashes'")
      : [];
    attrTarget = {
      original: '',
      before: ' ',
      after: '',
      name: 'style-src-attr',
      tokens: ['style-src-attr', ...baseSources],
      changed: true,
    };
    let insertAt = base ? parts.indexOf(base) + 1 : parts.length;
    if (!base && parts.length && !parts[parts.length - 1].name) insertAt--;
    parts.splice(insertAt, 0, attrTarget);
    directives.set('style-src-attr', attrTarget);
  }
  add(attrTarget, found.styleAttrs, found.styleAttrs.size > 0);

  for (const [part, group] of groups) {
    const hashes = [...group.hashes].sort();
    const old = part.tokens.slice(1);
    const first = old.findIndex(isHash);
    if (first < 0 && hashes.length === 0) continue;

    const sources = [];
    let inserted = false;
    for (const token of old) {
      if (isHash(token)) {
        if (!inserted) {
          sources.push(...hashes);
          inserted = true;
        }
      } else {
        sources.push(token);
      }
    }
    if (!inserted) {
      const self = sources.indexOf("'self'");
      sources.splice(self >= 0 ? self + 1 : 0, 0, ...hashes);
    }

    for (let n = sources.length - 1; n >= 0; n--) {
      if (hashes.length && sources[n].toLowerCase() === "'none'") sources.splice(n, 1);
    }
    if (group.unsafeHashes && !sources.includes("'unsafe-hashes'")) {
      const at = sources.findIndex(isHash);
      sources.splice(at >= 0 ? at : sources.length, 0, "'unsafe-hashes'");
    }
    if (!group.unsafeHashes && part.name === 'style-src-attr') {
      for (let n = sources.length - 1; n >= 0; n--) {
        if (sources[n] === "'unsafe-hashes'") sources.splice(n, 1);
      }
    }
    if (sources.length === 0) sources.push("'none'");
    const next = [part.tokens[0], ...sources];
    if (next.join(' ') !== part.tokens.join(' ')) {
      part.tokens = next;
      part.changed = true;
    }
  }

  return parts.map((part) => part.changed
    ? part.before + part.tokens.join(' ') + part.after
    : part.original).join(';');
}

function findHtml(directory) {
  if (!existsSync(directory)) {
    throw new Error('Deployed output directory not found: ' + directory + ' (run npm run build first)');
  }
  const files = [];
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
        walk(path);
      } else if (entry.isFile() && /\.html?$/i.test(entry.name)) {
        files.push(path);
      }
    }
  }
  walk(directory);
  if (files.length === 0) throw new Error('No HTML files found in ' + directory);
  return files.sort();
}

function main() {
  if (process.argv.length > 2) throw new Error('Usage: node scripts/update-csp-hashes.mjs');
  const files = findHtml(output);
  const found = {
    scripts: new Set(),
    styles: new Set(),
    styleAttrs: new Set(),
  };
  for (const file of files) {
    try {
      scanHtml(readFileSync(file), found);
    } catch (error) {
      throw new Error(relative(root, file) + ': ' + error.message, { cause: error });
    }
  }

  const original = readFileSync(configPath, 'utf8');
  const config = JSON.parse(original);
  const headers = config.globalHeaders || {};
  const keys = Object.keys(headers).filter((key) =>
    ['content-security-policy', 'content-security-policy-report-only'].includes(key.toLowerCase()));
  if (!keys.some((key) => key.toLowerCase() === 'content-security-policy')) {
    throw new Error('No Content-Security-Policy found in globalHeaders of staticwebapp.config.json');
  }

  let updated = original;
  for (const key of keys) {
    const previous = headers[key];
    if (typeof previous !== 'string') throw new Error(key + ' must be a string');
    const next = updatePolicy(previous, found);
    if (next !== previous) {
      const pattern = new RegExp('(' + JSON.stringify(key).replace(/[.*+?^$()|[\]\\]/g, '\\$&') + '\\s*:\\s*)' +
        JSON.stringify(previous).replace(/[.*+?^$()|[\]\\]/g, '\\$&'), 'g');
      const matches = [...updated.matchAll(pattern)];
      if (matches.length !== 1) {
        config.globalHeaders[key] = next;
        updated = null;
        break;
      }
      updated = updated.replace(pattern, (_, prefix) => prefix + JSON.stringify(next));
      config.globalHeaders[key] = next;
    }
  }
  if (updated === null) {
    for (const key of keys) config.globalHeaders[key] = updatePolicy(headers[key], found);
    updated = JSON.stringify(config, null, 2) + (original.endsWith('\n') ? '\n' : '');
  }
  JSON.parse(updated);
  if (updated !== original) writeFileSync(configPath, updated);
  const deployedConfig = join(output, 'staticwebapp.config.json');
  copyFileSync(configPath, deployedConfig);

  console.log(
    'CSP hashes: scanned ' + files.length + ' HTML file(s); ' +
    found.scripts.size + ' script, ' + found.styles.size + ' style element, ' +
    found.styleAttrs.size + ' style attribute hash(es). ' +
    (updated !== original ? 'Updated staticwebapp.config.json.' : 'Configuration is unchanged.'),
  );
}

try {
  main();
} catch (error) {
  console.error('CSP hash update failed: ' + error.message);
  process.exitCode = 1;
}
