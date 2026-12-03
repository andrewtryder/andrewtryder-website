import { execFile } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const ROOT = resolve(import.meta.dirname, '..');
const BRAND_DIR = resolve(ROOT, 'assets/brand');
const IMAGES_DIR = resolve(ROOT, 'assets/images');
const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const PALETTE = {
  charcoal: '#202A28',
  offWhite: '#F5F3ED',
  grayGreenLight: '#7C8681',
  grayGreenDark: '#8C9691',
  grayGreenFavicon: '#A2ACA7',
};

/**
 * Generates clean, non-overlapping SVG path geometry for the refined ATR monogram
 * inside a 126 x 88 viewBox (cap-line y = 4.0, baseline y = 84.0, height = 80.0).
 */
function buildMonogramGeometry({
  strokeStem = 9.0,
  strokeHoriz = 8.5,
  strokeDiag = 8.7,
  knockoutGap = 0,
  tight = false,
} = {}) {
  const rawYTop = 4.0;
  const rawYBot = 84.0;
  const height = rawYBot - rawYTop; // 80.0

  // Left A leg horizontal span calculation first so we know exact outer left bound
  const dxA = 27.0;
  const lenA = Math.hypot(dxA, height);
  const horizDiagA = (strokeDiag * lenA) / height;
  const rawAOuterBotX = 40.0 - horizDiagA - dxA; // 3.818...

  const ox = tight ? -rawAOuterBotX : 0;
  const oy = tight ? -rawYTop : 0;
  const fx = (v) => +(v + ox).toFixed(3);
  const fy = (v) => +(v + oy).toFixed(3);

  const yTop = fy(rawYTop);
  const yBot = fy(rawYBot);
  const yBarBot = fy(rawYTop + strokeHoriz);

  // Central T anchored at x = 68.0
  const xTCenter = 68.0;
  const xTStemL = fx(xTCenter - strokeStem / 2);
  const xTStemR = fx(xTCenter + strokeStem / 2);
  const xTBarBaseL = 40.0;
  const xTBarBaseR = 96.0;
  const xTBarL = fx(xTBarBaseL + knockoutGap);
  const xTBarR = fx(xTBarBaseR - knockoutGap);

  // Unified horizontal midline (56% down from cap-line)
  const rawYMidTop = 44.5;
  const rawYMidBot = rawYMidTop + strokeHoriz;
  const yMidTop = fy(rawYMidTop);
  const yMidBot = fy(rawYMidBot);

  const aInnerTopX = fx(xTBarBaseL);
  const aOuterTopX = fx(xTBarBaseL - horizDiagA);
  const aOuterBotX = fx(rawAOuterBotX);
  const aInnerBotX = fx(xTBarBaseL - dxA);

  const aInnerMidTopX = fx(xTBarBaseL - dxA * ((rawYMidTop - rawYTop) / height));
  const aInnerMidBotX = fx(xTBarBaseL - dxA * ((rawYMidBot - rawYTop) / height));
  const aBarEndX = fx(xTCenter - strokeStem / 2 - knockoutGap);

  // Right R bowl
  const ryOut = +((rawYMidBot - rawYTop) / 2).toFixed(3);
  const ryIn = +((rawYMidTop - (rawYTop + strokeHoriz)) / 2).toFixed(3);
  const rxOut = 26.0;
  const rxIn = +(rxOut - strokeStem).toFixed(3);
  const rBarStartX = fx(xTCenter + strokeStem / 2 + knockoutGap);
  const rJoinX = fx(xTBarBaseR);

  // R diagonal leg
  const dyLeg = rawYBot - rawYMidBot;
  const dxLeg = 16.5;
  const lenLeg = Math.hypot(dxLeg, dyLeg);
  const horizDiagLeg = (strokeDiag * lenLeg) / dyLeg;
  const rawRLegOuterTopX = 94.0;
  const rLegOuterTopX = fx(rawRLegOuterTopX);
  const rLegOuterBotX = fx(rawRLegOuterTopX + dxLeg);
  const rLegInnerBotX = fx(rawRLegOuterTopX + dxLeg - horizDiagLeg);
  const rLegInnerTopX = fx(rawRLegOuterTopX - horizDiagLeg);

  const tPath = [
    `M ${xTBarL} ${yTop}`,
    `H ${xTBarR}`,
    `V ${yBarBot}`,
    `H ${xTStemR}`,
    `V ${yBot}`,
    `H ${xTStemL}`,
    `V ${yBarBot}`,
    `H ${xTBarL}`,
    'Z',
  ].join(' ');

  const aPath = [
    `M ${aOuterTopX} ${yTop}`,
    `H ${aInnerTopX}`,
    `L ${aInnerMidTopX} ${yMidTop}`,
    `H ${aBarEndX}`,
    `V ${yMidBot}`,
    `H ${aInnerMidBotX}`,
    `L ${aInnerBotX} ${yBot}`,
    `H ${aOuterBotX}`,
    'Z',
  ].join(' ');

  const rPath = [
    `M ${rJoinX} ${yTop}`,
    `A ${rxOut} ${ryOut} 0 0 1 ${rJoinX} ${yMidBot}`,
    `H ${rLegOuterTopX}`,
    `L ${rLegOuterBotX} ${yBot}`,
    `H ${rLegInnerBotX}`,
    `L ${rLegInnerTopX} ${yMidBot}`,
    `H ${rBarStartX}`,
    `V ${yMidTop}`,
    `H ${rJoinX}`,
    `A ${rxIn} ${ryIn} 0 0 0 ${rJoinX} ${yBarBot}`,
    'Z',
  ].join(' ');

  const tightWidth = +(xTBarBaseR + rxOut - rawAOuterBotX).toFixed(3);
  return { tPath, aPath, rPath, tightWidth, tightHeight: height };
}

function renderMarkGroup({
  primaryColor,
  secondaryColor,
  strokeStem = 9.0,
  strokeHoriz = 8.5,
  strokeDiag = 8.7,
  knockoutGap = 0,
  tight = false,
  transform = '',
}) {
  const { tPath, aPath, rPath } = buildMonogramGeometry({
    strokeStem,
    strokeHoriz,
    strokeDiag,
    knockoutGap,
    tight,
  });
  const wrapStart = transform ? `  <g transform="${transform}">\n` : '';
  const wrapEnd = transform ? '  </g>\n' : '';
  const pad = transform ? '    ' : '  ';
  return (
    `${wrapStart}` +
    `${pad}<path d="${aPath}" fill="${secondaryColor}"/>\n` +
    `${pad}<path d="${rPath}" fill="${secondaryColor}"/>\n` +
    `${pad}<path d="${tPath}" fill="${primaryColor}"/>\n` +
    `${wrapEnd}`
  );
}

const { tightWidth: TIGHT_W, tightHeight: TIGHT_H } = buildMonogramGeometry({ tight: true });
const TIGHT_VIEWBOX = `0 0 ${TIGHT_W} ${TIGHT_H}`;

function buildStandaloneSvg({ title, viewBox = TIGHT_VIEWBOX, body }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img" aria-label="${title}">
  <title>${title}</title>
${body}</svg>
`;
}

function buildLockupSvg({ primaryColor, secondaryColor, textColor, title }) {
  const markBody = renderMarkGroup({
    primaryColor,
    secondaryColor,
    tight: true,
    transform: 'translate(0, 8.4) scale(0.29)',
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 242 40" role="img" aria-label="${title}">
  <title>${title}</title>
${markBody}  <text x="45" y="28.5" fill="${textColor}" font-family="'Newsreader', Georgia, 'Times New Roman', serif" font-size="24" font-weight="600" letter-spacing="-0.3">Andrew Ryder</text>
</svg>
`;
}

function createIcoFromPngs(pngEntries) {
  // pngEntries: Array<{ width, height, data: Buffer }>
  const count = pngEntries.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = ICO
  header.writeUInt16LE(count, 4);

  const dirEntries = [];
  let offset = 6 + count * 16;

  for (const entry of pngEntries) {
    const dir = Buffer.alloc(16);
    dir.writeUInt8(entry.width >= 256 ? 0 : entry.width, 0);
    dir.writeUInt8(entry.height >= 256 ? 0 : entry.height, 1);
    dir.writeUInt8(0, 2); // color palette
    dir.writeUInt8(0, 3); // reserved
    dir.writeUInt16LE(1, 4); // color planes
    dir.writeUInt16LE(32, 6); // bits per pixel
    dir.writeUInt32LE(entry.data.length, 8);
    dir.writeUInt32LE(offset, 12);
    dirEntries.push(dir);
    offset += entry.data.length;
  }

  return Buffer.concat([header, ...dirEntries, ...pngEntries.map((e) => e.data)]);
}

async function renderSvgToPng(svgContent, size, outPath, tmpDir) {
  const htmlPath = resolve(tmpDir, `render-${size}.html`);
  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  html, body { margin: 0; padding: 0; width: ${size}px; height: ${size}px; overflow: hidden; background: transparent; }
  svg { display: block; width: ${size}px; height: ${size}px; }
</style>
</head>
<body>${svgContent}</body>
</html>`;
  await writeFile(htmlPath, html, 'utf8');
  await execFileAsync(CHROME_BIN, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--default-background-color=00000000',
    `--window-size=${size},${size}`,
    '--force-device-scale-factor=1',
    `--screenshot=${outPath}`,
    `file://${htmlPath}`,
  ]);
  return readFile(outPath);
}

await mkdir(BRAND_DIR, { recursive: true });
await mkdir(IMAGES_DIR, { recursive: true });

// 1. Positive unboxed SVG (tight viewBox, zero dead whitespace)
const positiveSvg = buildStandaloneSvg({
  title: 'Andrew Ryder ATR Monogram',
  body: renderMarkGroup({
    primaryColor: PALETTE.charcoal,
    secondaryColor: PALETTE.grayGreenLight,
    tight: true,
  }),
});

// 2. Inverted unboxed SVG (tight viewBox, zero dead whitespace)
const invertedSvg = buildStandaloneSvg({
  title: 'Andrew Ryder ATR Monogram (Inverted)',
  body: renderMarkGroup({
    primaryColor: PALETTE.offWhite,
    secondaryColor: PALETTE.grayGreenDark,
    tight: true,
  }),
});

// 3. Outlined square SVG (160x160; mark 126x88 optically centered: dx=17.5, dy=36)
const outlinedSquareSvg = buildStandaloneSvg({
  title: 'Andrew Ryder ATR Monogram (Outlined Square)',
  viewBox: '0 0 160 160',
  body:
    `  <rect x="4" y="4" width="152" height="152" fill="${PALETTE.offWhite}" stroke="${PALETTE.charcoal}" stroke-width="4.5"/>\n` +
    renderMarkGroup({
      primaryColor: PALETTE.charcoal,
      secondaryColor: PALETTE.grayGreenLight,
      transform: 'translate(17.5, 36)',
    }),
});

// 4. Filled square SVG (160x160; mark 126x88 optically centered: dx=17.5, dy=36)
const filledSquareSvg = buildStandaloneSvg({
  title: 'Andrew Ryder ATR Monogram (Filled Square)',
  viewBox: '0 0 160 160',
  body:
    `  <rect x="0" y="0" width="160" height="160" fill="${PALETTE.charcoal}"/>\n` +
    renderMarkGroup({
      primaryColor: PALETTE.offWhite,
      secondaryColor: PALETTE.grayGreenDark,
      transform: 'translate(17.5, 36)',
    }),
});

// 5. Monochrome positive SVG (single charcoal ink with architectural knockout seams)
const monoPositiveSvg = buildStandaloneSvg({
  title: 'Andrew Ryder ATR Monogram (Monochrome Positive)',
  body: renderMarkGroup({
    primaryColor: PALETTE.charcoal,
    secondaryColor: PALETTE.charcoal,
    knockoutGap: 2.6,
    tight: true,
  }),
});

// 6. Monochrome inverted SVG (single off-white ink with architectural knockout seams)
const monoInvertedSvg = buildStandaloneSvg({
  title: 'Andrew Ryder ATR Monogram (Monochrome Inverted)',
  body: renderMarkGroup({
    primaryColor: PALETTE.offWhite,
    secondaryColor: PALETTE.offWhite,
    knockoutGap: 2.6,
    tight: true,
  }),
});

// 7. Small-size optimized favicon SVG (64x64 with heavier optical strokes and tighter framing)
// Scale 126x88 mark by 0.425 -> 53.55 x 37.4, centered cleanly inside 64x64: dx=4.8, dy=13.3
const faviconSvg = buildStandaloneSvg({
  title: 'Andrew Ryder Favicon',
  viewBox: '0 0 64 64',
  body:
    `  <rect x="0" y="0" width="64" height="64" fill="${PALETTE.charcoal}"/>\n` +
    renderMarkGroup({
      primaryColor: PALETTE.offWhite,
      secondaryColor: PALETTE.grayGreenFavicon,
      strokeStem: 10.6,
      strokeHoriz: 9.8,
      strokeDiag: 10.0,
      transform: 'translate(4.8, 13.3) scale(0.425)',
    }),
});

// 8. Horizontal lockup SVGs
const lockupPositiveSvg = buildLockupSvg({
  primaryColor: PALETTE.charcoal,
  secondaryColor: PALETTE.grayGreenLight,
  textColor: PALETTE.charcoal,
  title: 'Andrew Ryder — Brand Lockup',
});

const lockupInvertedSvg = buildLockupSvg({
  primaryColor: PALETTE.offWhite,
  secondaryColor: PALETTE.grayGreenDark,
  textColor: PALETTE.offWhite,
  title: 'Andrew Ryder — Brand Lockup (Inverted)',
});

await Promise.all([
  writeFile(resolve(BRAND_DIR, 'atr-monogram-positive.svg'), positiveSvg, 'utf8'),
  writeFile(resolve(BRAND_DIR, 'atr-monogram-inverted.svg'), invertedSvg, 'utf8'),
  writeFile(resolve(BRAND_DIR, 'atr-monogram-square-outlined.svg'), outlinedSquareSvg, 'utf8'),
  writeFile(resolve(BRAND_DIR, 'atr-monogram-square-filled.svg'), filledSquareSvg, 'utf8'),
  writeFile(resolve(BRAND_DIR, 'atr-monogram-mono-positive.svg'), monoPositiveSvg, 'utf8'),
  writeFile(resolve(BRAND_DIR, 'atr-monogram-mono-inverted.svg'), monoInvertedSvg, 'utf8'),
  writeFile(resolve(BRAND_DIR, 'atr-favicon.svg'), faviconSvg, 'utf8'),
  writeFile(resolve(BRAND_DIR, 'atr-lockup-horizontal-positive.svg'), lockupPositiveSvg, 'utf8'),
  writeFile(resolve(BRAND_DIR, 'atr-lockup-horizontal-inverted.svg'), lockupInvertedSvg, 'utf8'),
]);

// Rasterize PNGs & ICO using headless Chrome into temp scratch dir
const tmpDir = '/tmp/atr-brand-render';
await mkdir(tmpDir, { recursive: true });

try {
  const avatar1024 = await renderSvgToPng(
    filledSquareSvg,
    1024,
    resolve(BRAND_DIR, 'atr-avatar-1024.png'),
    tmpDir,
  );
  const touch180 = await renderSvgToPng(
    filledSquareSvg,
    180,
    resolve(ROOT, 'apple-touch-icon.png'),
    tmpDir,
  );
  await writeFile(resolve(IMAGES_DIR, 'apple-touch-icon.png'), touch180);

  const fav16 = await renderSvgToPng(
    faviconSvg,
    16,
    resolve(IMAGES_DIR, 'favicon-16x16.png'),
    tmpDir,
  );
  const fav32 = await renderSvgToPng(
    faviconSvg,
    32,
    resolve(IMAGES_DIR, 'favicon-32x32.png'),
    tmpDir,
  );
  const fav48 = await renderSvgToPng(
    faviconSvg,
    48,
    resolve(tmpDir, 'favicon-48x48.png'),
    tmpDir,
  );

  const icoBuffer = createIcoFromPngs([
    { width: 16, height: 16, data: fav16 },
    { width: 32, height: 32, data: fav32 },
    { width: 48, height: 48, data: fav48 },
  ]);
  await writeFile(resolve(ROOT, 'favicon.ico'), icoBuffer);
  await writeFile(resolve(IMAGES_DIR, 'favicon.ico'), icoBuffer);

  console.log(
    `Generated 9 SVGs + raster assets (avatar ${avatar1024.length}B, touch ${touch180.length}B, ico ${icoBuffer.length}B)`,
  );
} finally {
  await rm(tmpDir, { recursive: true, force: true });
}
