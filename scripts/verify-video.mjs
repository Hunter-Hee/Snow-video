/**
 * Generalized Automated DOM & Pixel QA Gate for snow-video projects.
 * Reads ./qa.config.mjs from current working directory.
 * Usage:
 *   node verify-video.mjs [--check-mp4]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const rootDir = process.cwd();
const checkMp4 = process.argv.includes('--check-mp4');
const configPath = path.join(rootDir, 'qa.config.mjs');
if (!fs.existsSync(configPath)) {
  console.error(`Missing qa.config.mjs in ${rootDir}`);
  process.exit(1);
}
const cfg = (await import(pathToFileURL(configPath).href)).default;

const require = createRequire(path.join(rootDir, 'package.json'));
const { bundle } = require('@remotion/bundler');
const { openBrowser, selectComposition } = require('@remotion/renderer');

const CHROME_CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
];
const CHROME = CHROME_CANDIDATES.find((p) => fs.existsSync(p));

let passed = 0;
let failed = 0;
const failures = [];

function assert(cond, name, detail = '') {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${name}${detail ? ` — ${detail}` : ''}`);
  } else {
    failed++;
    failures.push(`${name}: ${detail}`);
    console.error(`  [FAIL] ${name} — ${detail}`);
  }
}

console.log(`=== snow-video Automated QA Gate (${cfg.compositionId}) ===\n`);

// 1. Source invariants
function walkTs(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkTs(full, acc);
    else if (/\.(ts|tsx)$/.test(ent.name)) acc.push(full);
  }
  return acc;
}
const srcFiles = walkTs(path.join(rootDir, 'src'));
const srcAll = srcFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

assert(
  !srcAll.includes('Easing.back') && !srcAll.includes('impactFrames'),
  'T1.1 Zero camera shake or elastic overshoot in source',
  'No Easing.back or impactFrames detected'
);

const headlines = [...srcAll.matchAll(/headline="([^"]+)"/g)].map((m) => m[1]);
const badHeadlines = headlines.filter((h) => /[.,!?;:—–\-/]/.test(h) || /\.com|http/i.test(h));
assert(
  badHeadlines.length === 0,
  'T1.2 Intertitle headlines are punctuation-free and URL-free',
  headlines.length ? `[${headlines.join(' | ')}]` : 'Checked'
);

// 2. Bundle & mount live Chromium composition
const serveUrl = await bundle({
  entryPoint: path.resolve(rootDir, cfg.entryPoint || 'src/index.ts'),
  publicDir: path.join(rootDir, 'public'),
});
const composition = await selectComposition({
  serveUrl,
  id: cfg.compositionId,
  ...(CHROME ? { browserExecutable: CHROME } : {}),
});

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(serveUrl, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(serveUrl, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  const mime =
    ext === '.html' ? 'text/html'
    : ext === '.js' ? 'application/javascript'
    : ext === '.css' ? 'text/css'
    : ext === '.otf' ? 'font/otf'
    : ext === '.ttf' ? 'font/ttf'
    : ext === '.wav' ? 'audio/wav'
    : 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': mime });
  fs.createReadStream(filePath).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await openBrowser('chrome', {
  ...(CHROME ? { browserExecutable: CHROME } : {}),
  shouldDumpIo: false,
});

const qaDir = path.join(rootDir, 'out', 'qa');
fs.mkdirSync(qaDir, { recursive: true });

try {
  const page = await browser.newPage({ context: () => null, logLevel: 'error', indent: false, pageIndex: 0 });
  await page.setViewport({ width: composition.width, height: composition.height, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument(() => {
    window.remotion_inputProps = JSON.stringify({ type: 'payload', payload: '{}' });
    window.remotion_initialFrame = 0;
    window.remotion_attempt = 0;
    window.remotion_audioEnabled = false;
    window.remotion_videoEnabled = true;
    window.remotion_logLevel = 'error';
  });
  await page.goto({ url: `http://127.0.0.1:${port}/index.html`, timeout: 30000 });
  for (let i = 0; i < 80; i++) {
    if (await page.evaluate(() => typeof window.remotion_setBundleMode === 'function')) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  await page.evaluate((comp) => {
    window.remotion_setBundleMode({
      type: 'composition',
      frameRange: [0, comp.durationInFrames - 1],
      compositionName: comp.id,
      serializedResolvedPropsWithSchema: JSON.stringify({ type: 'payload', payload: '{}' }),
      compositionDurationInFrames: comp.durationInFrames,
      compositionFps: comp.fps,
      compositionHeight: comp.height,
      compositionWidth: comp.width,
    });
  }, composition);

  for (let i = 0; i < 80; i++) {
    if (await page.evaluate(() => typeof window.remotion_setFrame === 'function')) break;
    await new Promise((r) => setTimeout(r, 100));
  }

  async function gotoFrame(frame) {
    await page.evaluate((f, id) => {
      if (typeof window.remotion_setMediaEnabled === 'function') window.remotion_setMediaEnabled(true, false);
      window.remotion_setFrame(f, id, 0);
    }, frame, cfg.compositionId);
    await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => document.fonts.ready.then(res)))));
    await new Promise((r) => setTimeout(r, 60));
  }

  async function captureB64() {
    const res = await page._client().send('Page.captureScreenshot', { format: 'png' });
    return res?.value?.data ?? res?.data;
  }

  // T2.1 Fonts loaded
  await gotoFrame(0);
  const loadedFonts = await page.evaluate(() =>
    [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/['"]/g, ''))
  );
  const missingFonts = (cfg.requiredFonts || ['SF Pro Display', 'SF Pro Text']).filter(
    (req) => !loadedFonts.includes(req)
  );
  assert(missingFonts.length === 0, 'T2.1 Required fonts loaded in Chromium', `Loaded: ${[...new Set(loadedFonts)].join(', ')}`);

  // T2.2 Stage backdrop RGB
  if (Array.isArray(cfg.expectedStageBg)) {
    const b64 = await captureB64();
    const px = await page.evaluate(async (pngB64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${pngB64}`;
      await new Promise((r) => (img.onload = r));
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(12, 12, 1, 1).data;
      return [d[0], d[1], d[2]];
    }, b64);
    const maxDiff = Math.max(...px.map((v, i) => Math.abs(v - cfg.expectedStageBg[i])));
    assert(maxDiff <= 2, 'T2.2 Stage background RGB matches preset', `Measured [${px.join(',')}] vs expected [${cfg.expectedStageBg.join(',')}]`);
  }

  // T2.3 Zero-jitter static holds
  for (const [fA, fB, label] of cfg.holdFramePairs || []) {
    await gotoFrame(fA);
    const bA = await captureB64();
    fs.writeFileSync(path.join(qaDir, `qa-hold-${String(fA).padStart(4, '0')}.png`), Buffer.from(bA, 'base64'));
    await gotoFrame(fB);
    const bB = await captureB64();
    const stats = await page.evaluate(async (pA, pB) => {
      const load = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = `data:image/png;base64,${src}`; });
      const [iA, iB] = await Promise.all([load(pA), load(pB)]);
      const c = document.createElement('canvas');
      c.width = iA.width;
      c.height = iA.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(iA, 0, 0);
      const dA = ctx.getImageData(0, 0, c.width, c.height).data;
      ctx.drawImage(iB, 0, 0);
      const dB = ctx.getImageData(0, 0, c.width, c.height).data;
      let changed = 0;
      let maxDelta = 0;
      for (let i = 0; i < dA.length; i += 4) {
        const d = Math.max(Math.abs(dA[i] - dB[i]), Math.abs(dA[i + 1] - dB[i + 1]), Math.abs(dA[i + 2] - dB[i + 2]));
        if (d > 0) changed++;
        if (d > maxDelta) maxDelta = d;
      }
      return { pct: (changed / (c.width * c.height)) * 100, maxDelta };
    }, bA, bB);
    assert(stats.maxDelta === 0, `T2.3 Zero-jitter hold (${label}: f${fA} vs f${fB})`, `changed=${stats.pct.toFixed(4)}%, maxRGBDelta=${stats.maxDelta}`);
  }

  // T2.4 Intertitle zero hard-clip line
  for (const item of cfg.intertitleRiseFrames || []) {
    await gotoFrame(item.frame);
    const b64 = await captureB64();
    fs.writeFileSync(path.join(qaDir, `qa-rise-${String(item.frame).padStart(4, '0')}.png`), Buffer.from(b64, 'base64'));
    const clipViolation = await page.evaluate(() => {
      const root = document.querySelector('[data-testid="apple-intertitle"]');
      if (!root) return 'missing apple-intertitle';
      const nodes = root.querySelectorAll('*');
      for (const el of nodes) {
        const cs = getComputedStyle(el);
        if (cs.clipPath && cs.clipPath !== 'none') return `clipPath=${cs.clipPath}`;
        if (cs.overflow === 'hidden' || cs.overflowY === 'hidden') return `overflow=${cs.overflow}`;
      }
      return null;
    });
    assert(!clipViolation, `T2.4 Zero shadow clip on intertitle (${item.label}: f${item.frame})`, clipViolation || 'Clean');
  }

  // T2.5 Window framing & single-light shadow check
  if (typeof cfg.windowVisibleFrame === 'number') {
    await gotoFrame(cfg.windowVisibleFrame);
    const b64 = await captureB64();
    fs.writeFileSync(path.join(qaDir, `qa-window-${String(cfg.windowVisibleFrame).padStart(4, '0')}.png`), Buffer.from(b64, 'base64'));
    const winInfo = await page.evaluate(() => {
      const el = document.querySelector('[data-testid="mac-window"]');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { width: r.width, height: r.height, areaPct: ((r.width * r.height) / (1920 * 1080)) * 100, shadow: getComputedStyle(el).boxShadow };
    });
    assert(
      winInfo && winInfo.areaPct >= (cfg.expectedFramingMinAreaPct ?? 55),
      `T2.5 Window framing area compliance (f${cfg.windowVisibleFrame})`,
      winInfo ? `${Math.round(winInfo.width)}x${Math.round(winInfo.height)} (${winInfo.areaPct.toFixed(1)}%)` : 'mac-window not found'
    );
  }

  // T2.6 Single-row toolbar checks
  for (const tb of cfg.singleRowToolbars || []) {
    await gotoFrame(tb.frame);
    const res = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return { ok: false, detail: `Selector not found: ${sel}` };
      const cys = [...el.children].map((c) => {
        const r = c.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      const diff = Math.max(...cys) - Math.min(...cys);
      return { ok: diff <= 4, detail: `maxCyDiff=${diff.toFixed(1)}px` };
    }, tb.selector);
    assert(res.ok, `T2.6 Single-row toolbar (${tb.selector} @ f${tb.frame})`, res.detail);
  }

  // T2.7 Cursor hit accuracy
  for (const hit of cfg.cursorHits || []) {
    await gotoFrame(hit.frame);
    const res = await page.evaluate(({ x, y, testId }) => {
      const target = document.querySelector(`[data-testid="${testId}"]`);
      const rig = document.querySelector('[data-testid="camera-rig"]');
      if (!target) return { ok: false, detail: `Missing data-testid="${testId}"` };
      const scale = rig ? parseFloat(rig.getAttribute('data-scale') || '1') : 1;
      const tx = rig ? parseFloat(rig.getAttribute('data-tx') || '0') : 0;
      const ty = rig ? parseFloat(rig.getAttribute('data-ty') || '0') : 0;
      const sx = x * scale + tx;
      const sy = y * scale + ty;
      const r = target.getBoundingClientRect();
      const inside = sx >= r.left - 4 && sx <= r.right + 4 && sy >= r.top - 4 && sy <= r.bottom + 4;
      return { ok: inside, detail: `cursor(${sx.toFixed(0)},${sy.toFixed(0)}) vs box[${r.left.toFixed(0)}..${r.right.toFixed(0)}, ${r.top.toFixed(0)}..${r.bottom.toFixed(0)}]` };
    }, hit);
    assert(res.ok, `T2.7 Cursor hit (${hit.label} @ f${hit.frame})`, res.detail);
  }

  await page.close();
} finally {
  await browser.close({ silent: true });
  server.close();
}

// 3. Optional MP4 validation
if (checkMp4 && cfg.outputMp4Path) {
  const mp4 = path.resolve(rootDir, cfg.outputMp4Path);
  const exists = fs.existsSync(mp4);
  const size = exists ? fs.statSync(mp4).size : 0;
  const header = exists ? fs.readFileSync(mp4).subarray(4, 8).toString('ascii') : '';
  assert(exists && size > 500_000 && header === 'ftyp', 'T3.1 Output MP4 integrity check', `${(size / 1024 / 1024).toFixed(2)} MB (header=${header})`);
}

console.log(`\n=== QA Summary: ${passed} PASSED, ${failed} FAILED ===`);
if (failed > 0) {
  for (const f of failures) console.error(' -', f);
  process.exit(1);
}
