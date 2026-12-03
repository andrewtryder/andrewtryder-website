import { execFile } from 'node:child_process';
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const ROOT = resolve(import.meta.dirname, '..');
const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FONT_CACHE_DIR = '/tmp/atr-fonts';

const FONT_SOURCES = [
  {
    file: 'newsreader-500-opsz24.ttf',
    family: 'Newsreader',
    weight: 500,
    url: 'https://fonts.gstatic.com/s/newsreader/v26/cY9qfjOCX1hbuyalUrK49dLac06G1ZGsZBtoBCzBDXXD9JVF438wSo_ADA.ttf',
  },
  {
    file: 'newsreader-600-opsz24.ttf',
    family: 'Newsreader',
    weight: 600,
    url: 'https://fonts.gstatic.com/s/newsreader/v26/cY9qfjOCX1hbuyalUrK49dLac06G1ZGsZBtoBCzBDXXD9JVF438wpojADA.ttf',
  },
  {
    file: 'ibm-plex-sans-400.ttf',
    family: 'IBM Plex Sans',
    weight: 400,
    url: 'https://fonts.gstatic.com/s/ibmplexsans/v23/zYXGKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1swZSAXcomDVmadSD6llzAA.ttf',
  },
  {
    file: 'ibm-plex-sans-500.ttf',
    family: 'IBM Plex Sans',
    weight: 500,
    url: 'https://fonts.gstatic.com/s/ibmplexsans/v23/zYXGKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1swZSAXcomDVmadSD2FlzAA.ttf',
  },
  {
    file: 'ibm-plex-sans-600.ttf',
    family: 'IBM Plex Sans',
    weight: 600,
    url: 'https://fonts.gstatic.com/s/ibmplexsans/v23/zYXGKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1swZSAXcomDVmadSDNF5zAA.ttf',
  },
];

function parseArgs(argv) {
  const opts = {
    headline: 'Building useful software.\nSupporting meaningful work.',
    subtitle: 'Software, systems, infrastructure, and automation.',
    eyebrow: '',
    footerLeft: 'andrewtryder.com',
    footerRight: 'New Hampshire',
    out: resolve(ROOT, 'assets/images/og-andrew-ryder.jpg'),
  };

  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    const next = argv[i + 1];
    if (!next) continue;
    if (flag === '--headline') {
      opts.headline = next.replaceAll('\\n', '\n');
      i += 1;
    } else if (flag === '--subtitle') {
      opts.subtitle = next;
      i += 1;
    } else if (flag === '--eyebrow') {
      opts.eyebrow = next;
      i += 1;
    } else if (flag === '--footer-left') {
      opts.footerLeft = next;
      i += 1;
    } else if (flag === '--footer-right') {
      opts.footerRight = next;
      i += 1;
    } else if (flag === '--out') {
      opts.out = resolve(process.cwd(), next);
      i += 1;
    }
  }
  return opts;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

async function ensureFonts() {
  await mkdir(FONT_CACHE_DIR, { recursive: true });
  const fontFaces = [];

  for (const font of FONT_SOURCES) {
    const localPath = resolve(FONT_CACHE_DIR, font.file);
    let data;
    try {
      await stat(localPath);
      data = await readFile(localPath);
    } catch {
      const response = await fetch(font.url);
      if (!response.ok) {
        throw new Error(`Failed to fetch font ${font.file}: HTTP ${response.status}`);
      }
      data = Buffer.from(await response.arrayBuffer());
      await writeFile(localPath, data);
    }

    const base64 = data.toString('base64');
    fontFaces.push(`@font-face {
  font-family: '${font.family}';
  font-style: normal;
  font-weight: ${font.weight};
  font-display: block;
  src: url('data:font/ttf;base64,${base64}') format('truetype');
}`);
  }

  return fontFaces.join('\n');
}

function buildOgHtml({ fontCss, monogramSvg, opts }) {
  const headlineHtml = opts.headline
    .split('\n')
    .map((line) => escapeHtml(line))
    .join('<br>');

  const eyebrowHtml = opts.eyebrow
    ? `<p class="og-eyebrow">${escapeHtml(opts.eyebrow)}</p>`
    : '';

  const headlineSize = opts.headline.length > 72 ? '58px' : '68px';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
${fontCss}

* {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  width: 1200px;
  height: 630px;
  overflow: hidden;
  background-color: #F5F3ED;
  color: #202A28;
  -webkit-font-smoothing: antialiased;
}

.og-card {
  width: 1200px;
  height: 630px;
  background-color: #F5F3ED;
  border-top: 8px solid #365B50;
  padding: 64px 84px 56px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.og-brand {
  display: flex;
  align-items: center;
  gap: 16px;
}

.og-mark {
  display: block;
  width: 46px;
  height: 31px;
  flex-shrink: 0;
}

.og-wordmark {
  font-family: 'Newsreader', serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1;
  letter-spacing: -0.015em;
  color: #202A28;
  transform: translateY(1px);
}

.og-main {
  margin-block: auto;
  padding-block: 12px;
}

.og-eyebrow {
  margin: 0 0 14px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-weight: 600;
  font-size: 20px;
  letter-spacing: 0.02em;
  color: #53605C;
}

.og-headline {
  margin: 0;
  font-family: 'Newsreader', serif;
  font-weight: 500;
  font-size: ${headlineSize};
  line-height: 1.13;
  letter-spacing: -0.02em;
  color: #202A28;
}

.og-subtitle {
  margin: 24px 0 0;
  font-family: 'IBM Plex Sans', sans-serif;
  font-weight: 500;
  font-size: 27px;
  line-height: 1.4;
  color: #365B50;
}

.og-footer {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding-top: 22px;
  border-top: 1.5px solid #D8DCD5;
}

.og-domain {
  font-family: 'IBM Plex Sans', sans-serif;
  font-weight: 500;
  font-size: 24px;
  color: #202A28;
  letter-spacing: -0.01em;
}

.og-location {
  font-family: 'IBM Plex Sans', sans-serif;
  font-weight: 400;
  font-size: 22px;
  color: #53605C;
}
</style>
</head>
<body>
  <div class="og-card">
    <div class="og-brand">
      ${monogramSvg}
      <span class="og-wordmark">Andrew Ryder</span>
    </div>
    <div class="og-main">
      ${eyebrowHtml}
      <h1 class="og-headline">${headlineHtml}</h1>
      <p class="og-subtitle">${escapeHtml(opts.subtitle)}</p>
    </div>
    <div class="og-footer">
      <span class="og-domain">${escapeHtml(opts.footerLeft)}</span>
      <span class="og-location">${escapeHtml(opts.footerRight)}</span>
    </div>
  </div>
</body>
</html>`;
}

async function generateOgImage() {
  const opts = parseArgs(process.argv.slice(2));
  const fontCss = await ensureFonts();
  const rawMonogram = await readFile(resolve(ROOT, 'assets/brand/atr-monogram-positive.svg'), 'utf8');
  const monogramSvg = rawMonogram
    .replace(/^<\?xml[^>]*>\s*/i, '')
    .replace('<svg ', '<svg class="og-mark" ');

  const tmpDir = `/tmp/atr-og-render-${Date.now()}`;
  await mkdir(tmpDir, { recursive: true });
  await mkdir(resolve(opts.out, '..'), { recursive: true });

  const htmlPath = resolve(tmpDir, 'og.html');
  const pngPath = resolve(tmpDir, 'og.png');
  const html = buildOgHtml({ fontCss, monogramSvg, opts });

  try {
    await writeFile(htmlPath, html, 'utf8');
    await execFileAsync(CHROME_BIN, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--window-size=1200,630',
      '--force-device-scale-factor=1',
      `--screenshot=${pngPath}`,
      `file://${htmlPath}`,
    ]);

    await execFileAsync('sips', [
      '-s',
      'format',
      'jpeg',
      '-s',
      'formatOptions',
      '90',
      pngPath,
      '--out',
      opts.out,
    ]);

    const { stdout } = await execFileAsync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', opts.out]);
    const info = await stat(opts.out);
    console.log(`Generated ${opts.out} (${info.size} bytes)\n${stdout.trim()}`);
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
}

await generateOgImage();
