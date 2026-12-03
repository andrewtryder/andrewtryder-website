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

// Outlined vector path for "Andrew Ryder" in Newsreader SemiBold (600, opsz 24, 24px, letter-spacing -0.3)
const WORDMARK_OUTLINE_PATH =
  'M57.53 23L49.33 23L49.33 21.50L57.53 21.50L57.53 23M55.12 12.13L61.50 27.16L63.35 27.84L63.35 28.50L55.96 28.50L55.96 27.84L57.98 27.19L52.76 14.58L53.35 14.58L48.46 27.19L50.38 27.84L50.38 28.50L44.83 28.50L44.83 27.84L46.70 27.19L52.82 12.13M67.46 17.53L68.07 19.96L68.07 27.37L69.54 27.90L69.54 28.50L63.50 28.50L63.50 27.90L65.13 27.31L65.13 20.46Q64.89 20.16 64.50 19.91Q64.10 19.66 63.42 19.36L63.42 18.90L67.05 17.53L67.46 17.53M70.92 28.50L70.92 27.90L72.38 27.37L72.38 21.62Q72.38 21.04 72.16 20.64Q71.94 20.24 71.49 20.05Q71.04 19.85 70.35 19.85Q69.57 19.85 68.89 20.08Q68.21 20.32 67.81 20.68L67.38 20.15Q68.18 19.34 68.81 18.83Q69.43 18.31 69.96 18.04Q70.50 17.76 71.02 17.65Q71.54 17.54 72.13 17.54Q73.76 17.54 74.55 18.50Q75.33 19.46 75.33 21.46L75.33 27.31L76.97 27.90L76.97 28.50M85.94 26.75L85.94 21.16Q85.94 20.14 85.38 19.50Q84.83 18.86 83.70 18.86Q82.81 18.86 82.17 19.32Q81.54 19.78 81.21 20.69Q80.88 21.61 80.88 23Q80.88 24.34 81.24 25.22Q81.60 26.10 82.25 26.53Q82.91 26.96 83.81 26.96Q84.51 26.96 85.22 26.76Q85.93 26.56 86.60 26.10L86.60 27.04Q85.75 27.58 85.14 27.92Q84.54 28.27 84.08 28.46Q83.61 28.66 83.23 28.72Q82.86 28.79 82.46 28.79Q80.92 28.79 79.88 28.15Q78.83 27.50 78.30 26.35Q77.77 25.20 77.77 23.69Q77.77 22.21 78.26 21.07Q78.75 19.93 79.61 19.15Q80.47 18.36 81.57 17.95Q82.67 17.54 83.87 17.54Q84.53 17.54 85.13 17.64Q85.72 17.74 86.36 17.95Q86.98 18.16 87.73 18.52L85.94 18.90L85.94 14.06Q85.77 13.87 85.50 13.69Q85.23 13.51 84.89 13.34Q84.55 13.16 84.17 13L84.17 12.44L88.65 11.29L89.07 11.29L88.89 13.75L88.89 26.38Q89.01 26.50 89.20 26.63Q89.40 26.77 89.63 26.90Q89.85 27.04 90.08 27.14Q90.31 27.24 90.53 27.31L90.53 27.79L86.73 28.76L86.35 28.76M99.23 17.64Q99.95 17.64 100.28 18.03Q100.61 18.42 100.61 19Q100.61 19.75 100.17 20.16Q99.74 20.57 99.18 20.57Q98.72 20.57 98.36 20.48Q98 20.39 97.66 20.30Q97.32 20.22 96.90 20.22Q96.61 20.22 96.32 20.29Q96.03 20.35 95.76 20.48Q95.48 20.60 95.23 20.81L94.94 20.24Q95.67 19.54 96.28 19.04Q96.89 18.55 97.40 18.24Q97.92 17.93 98.36 17.78Q98.81 17.64 99.23 17.64M95.37 17.53L95.75 19.96L95.75 27.28L97.52 27.90L97.52 28.50L91.17 28.50L91.17 27.90L92.81 27.31L92.81 20.46Q92.63 20.24 92.37 20.06Q92.12 19.88 91.80 19.70Q91.49 19.52 91.10 19.36L91.10 18.90L94.97 17.53M106.31 17.54Q107.73 17.54 108.72 18.13Q109.70 18.72 110.25 19.85Q110.81 20.99 110.93 22.62L103.09 22.62L103.10 21.54L109.27 21.28L108.03 21.88Q107.99 20.84 107.76 20.16Q107.54 19.48 107.12 19.13Q106.70 18.79 106.08 18.79Q105.39 18.79 104.87 19.16Q104.35 19.54 104.06 20.35Q103.77 21.16 103.77 22.50Q103.77 23.84 104.25 24.77Q104.72 25.70 105.60 26.18Q106.49 26.65 107.70 26.65Q108.24 26.65 108.72 26.56Q109.21 26.46 109.68 26.26Q110.15 26.05 110.61 25.74L110.93 26.40Q110.22 27.14 109.49 27.68Q108.75 28.21 107.96 28.50Q107.17 28.79 106.29 28.79Q104.70 28.79 103.50 28.09Q102.30 27.40 101.63 26.16Q100.97 24.92 100.97 23.33Q100.97 21.71 101.60 20.39Q102.23 19.08 103.42 18.31Q104.61 17.54 106.31 17.54M125 26.32L126.98 18.91L125.58 18.49L125.58 17.83L129.65 17.83L129.65 18.49L128.43 18.92L125.51 28.64L123.59 28.64L120.19 20.23L120.92 20L117.55 28.64L115.62 28.64L112.59 19.07L111.11 18.48L111.11 17.83L117.05 17.83L117.05 18.49L115.62 18.96L117.81 26.33L117.18 26.30L120.45 17.69L122.27 17.69L125.65 26.33M137.60 19.62L142.59 19.62Q143.96 19.62 144.81 18.89Q145.67 18.16 145.67 16.73Q145.67 15.80 145.29 15.16Q144.92 14.51 144.08 14.17Q143.24 13.82 141.83 13.82L137.67 13.82L138.06 12.28L143.34 12.28Q145.35 12.28 146.59 12.82Q147.83 13.36 148.38 14.28Q148.94 15.20 148.94 16.34Q148.94 17.44 148.46 18.29Q147.97 19.15 146.99 19.71Q146.01 20.27 144.56 20.44L144.56 20.38Q145.64 20.42 146.27 20.70Q146.90 20.98 147.26 21.52Q147.62 22.06 147.89 22.94L148.81 25.84Q149.06 26.62 149.30 26.97Q149.54 27.32 149.88 27.41Q150.23 27.50 150.75 27.50L150.75 28.52Q149.25 28.63 148.31 28.59Q147.37 28.55 146.82 28.31Q146.28 28.07 145.98 27.58Q145.69 27.10 145.47 26.30L144.65 23.38Q144.39 22.48 144.13 21.99Q143.87 21.50 143.46 21.31Q143.05 21.11 142.33 21.11L137.99 21.11L137.60 19.62M135.02 12.28L140.17 12.28L140.17 27.19L142.01 27.84L142.01 28.50L135.02 28.50L135.02 27.84L136.88 27.19L136.88 13.58L135.02 12.92M154.99 18.96L158.48 26.44L156.91 29.60L151.76 19.07L150.27 18.48L150.27 17.83L156.44 17.83L156.44 18.49L154.99 18.96M153.33 34.73Q152.50 34.73 152 34.31Q151.50 33.90 151.50 33.17Q151.50 32.78 151.65 32.50Q151.81 32.22 152.04 32.06Q152.26 31.90 152.47 31.90Q152.70 31.90 152.94 31.99Q153.19 32.09 153.50 32.18Q153.80 32.28 154.19 32.28Q154.58 32.28 154.89 32.14Q155.20 32 155.48 31.65Q155.76 31.30 156.04 30.65L157.31 27.79L157.87 26.46L160.62 18.91L159.24 18.49L159.24 17.83L163.40 17.83L163.40 18.49L162.18 18.92L157.33 30.85Q156.70 32.38 156.12 33.22Q155.53 34.06 154.86 34.39Q154.20 34.73 153.33 34.73M171.56 26.75L171.56 21.16Q171.56 20.14 171 19.50Q170.44 18.86 169.32 18.86Q168.43 18.86 167.79 19.32Q167.16 19.78 166.83 20.69Q166.50 21.61 166.50 23Q166.50 24.34 166.86 25.22Q167.22 26.10 167.87 26.53Q168.52 26.96 169.42 26.96Q170.13 26.96 170.84 26.76Q171.55 26.56 172.22 26.10L172.22 27.04Q171.37 27.58 170.76 27.92Q170.16 28.27 169.69 28.46Q169.23 28.66 168.85 28.72Q168.48 28.79 168.08 28.79Q166.54 28.79 165.49 28.15Q164.44 27.50 163.92 26.35Q163.39 25.20 163.39 23.69Q163.39 22.21 163.88 21.07Q164.37 19.93 165.23 19.15Q166.09 18.36 167.19 17.95Q168.28 17.54 169.48 17.54Q170.14 17.54 170.74 17.64Q171.34 17.74 171.97 17.95Q172.60 18.16 173.35 18.52L171.56 18.90L171.56 14.06Q171.39 13.87 171.12 13.69Q170.85 13.51 170.51 13.34Q170.17 13.16 169.78 13L169.78 12.44L174.27 11.29L174.69 11.29L174.51 13.75L174.51 26.38Q174.63 26.50 174.82 26.63Q175.02 26.77 175.24 26.90Q175.47 27.04 175.70 27.14Q175.93 27.24 176.14 27.31L176.14 27.79L172.35 28.76L171.97 28.76M182.29 17.54Q183.72 17.54 184.70 18.13Q185.68 18.72 186.24 19.85Q186.79 20.99 186.91 22.62L179.07 22.62L179.08 21.54L185.25 21.28L184.02 21.88Q183.97 20.84 183.75 20.16Q183.52 19.48 183.10 19.13Q182.68 18.79 182.06 18.79Q181.38 18.79 180.85 19.16Q180.33 19.54 180.04 20.35Q179.76 21.16 179.76 22.50Q179.76 23.84 180.23 24.77Q180.70 25.70 181.59 26.18Q182.47 26.65 183.68 26.65Q184.22 26.65 184.71 26.56Q185.19 26.46 185.66 26.26Q186.13 26.05 186.60 25.74L186.91 26.40Q186.20 27.14 185.47 27.68Q184.74 28.21 183.94 28.50Q183.15 28.79 182.28 28.79Q180.68 28.79 179.48 28.09Q178.28 27.40 177.61 26.16Q176.95 24.92 176.95 23.33Q176.95 21.71 177.58 20.39Q178.21 19.08 179.40 18.31Q180.60 17.54 182.29 17.54M196.10 17.64Q196.82 17.64 197.15 18.03Q197.48 18.42 197.48 19Q197.48 19.75 197.05 20.16Q196.62 20.57 196.05 20.57Q195.59 20.57 195.24 20.48Q194.88 20.39 194.53 20.30Q194.19 20.22 193.77 20.22Q193.48 20.22 193.19 20.29Q192.91 20.35 192.63 20.48Q192.35 20.60 192.10 20.81L191.81 20.24Q192.55 19.54 193.15 19.04Q193.76 18.55 194.28 18.24Q194.79 17.93 195.24 17.78Q195.68 17.64 196.10 17.64M192.25 17.53L192.62 19.96L192.62 27.28L194.40 27.90L194.40 28.50L188.05 28.50L188.05 27.90L189.68 27.31L189.68 20.46Q189.50 20.24 189.25 20.06Q189 19.88 188.68 19.70Q188.36 19.52 187.97 19.36L187.97 18.90L191.84 17.53';

function buildLockupSvg({ primaryColor, secondaryColor, textColor, title, outlined = true }) {
  const markBody = renderMarkGroup({
    primaryColor,
    secondaryColor,
    tight: true,
    transform: 'translate(0, 8.4) scale(0.29)',
  });
  const wordmarkEl = outlined
    ? `  <path d="${WORDMARK_OUTLINE_PATH}" fill="${textColor}"/>`
    : `  <text x="45" y="28.5" fill="${textColor}" font-family="'Newsreader', Georgia, 'Times New Roman', serif" font-size="24" font-weight="600" letter-spacing="-0.3">Andrew Ryder</text>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 242 40" role="img" aria-label="${title}">
  <title>${title}</title>
${markBody}${wordmarkEl}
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

// 8. Horizontal lockup SVGs (portable vector outlines + editable text sources)
const lockupPositiveSvg = buildLockupSvg({
  primaryColor: PALETTE.charcoal,
  secondaryColor: PALETTE.grayGreenLight,
  textColor: PALETTE.charcoal,
  title: 'Andrew Ryder — Brand Lockup',
  outlined: true,
});

const lockupInvertedSvg = buildLockupSvg({
  primaryColor: PALETTE.offWhite,
  secondaryColor: PALETTE.grayGreenDark,
  textColor: PALETTE.offWhite,
  title: 'Andrew Ryder — Brand Lockup (Inverted)',
  outlined: true,
});

const lockupPositiveSourceSvg = buildLockupSvg({
  primaryColor: PALETTE.charcoal,
  secondaryColor: PALETTE.grayGreenLight,
  textColor: PALETTE.charcoal,
  title: 'Andrew Ryder — Brand Lockup',
  outlined: false,
});

const lockupInvertedSourceSvg = buildLockupSvg({
  primaryColor: PALETTE.offWhite,
  secondaryColor: PALETTE.grayGreenDark,
  textColor: PALETTE.offWhite,
  title: 'Andrew Ryder — Brand Lockup (Inverted)',
  outlined: false,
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
  writeFile(resolve(BRAND_DIR, 'atr-lockup-horizontal-positive-source.svg'), lockupPositiveSourceSvg, 'utf8'),
  writeFile(resolve(BRAND_DIR, 'atr-lockup-horizontal-inverted-source.svg'), lockupInvertedSourceSvg, 'utf8'),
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
