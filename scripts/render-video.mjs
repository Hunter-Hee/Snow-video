/**
 * Parameterized 1080p 60fps H.264 MP4 Renderer for snow-video projects.
 * Reads defaults from ./qa.config.mjs (overridable via --id, --entry, --out, --crf).
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const rootDir = process.cwd();
const args = process.argv.slice(2);
const arg = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i !== -1 ? args[i + 1] : fallback;
};

let cfg = {};
const cfgPath = path.join(rootDir, 'qa.config.mjs');
if (fs.existsSync(cfgPath)) {
  cfg = (await import(pathToFileURL(cfgPath).href)).default;
}

const compositionId = arg('--id', cfg.compositionId || 'ProductDemo');
const entryPoint = path.resolve(rootDir, arg('--entry', cfg.entryPoint || 'src/index.ts'));
const outPath = path.resolve(rootDir, arg('--out', cfg.outputMp4Path || 'out/product-demo-1080p60.mp4'));
const crf = Number(arg('--crf', '16'));

const require = createRequire(path.join(rootDir, 'package.json'));
const { bundle } = require('@remotion/bundler');
const { renderMedia, selectComposition } = require('@remotion/renderer');

const CHROME_CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
];
const CHROME = CHROME_CANDIDATES.find((p) => fs.existsSync(p));

fs.mkdirSync(path.dirname(outPath), { recursive: true });

console.log(`Bundling ${entryPoint}...`);
const serveUrl = await bundle({
  entryPoint,
  publicDir: path.join(rootDir, 'public'),
});

const composition = await selectComposition({
  serveUrl,
  id: compositionId,
  ...(CHROME ? { browserExecutable: CHROME } : {}),
});

console.log(`Rendering ${compositionId} (${composition.width}x${composition.height} @ ${composition.fps}fps, ${composition.durationInFrames} frames, crf=${crf})...`);
let lastPct = -1;
await renderMedia({
  composition,
  serveUrl,
  codec: 'h264',
  pixelFormat: 'yuv420p',
  crf,
  outputLocation: outPath,
  ...(CHROME ? { browserExecutable: CHROME } : {}),
  concurrency: 4,
  onProgress: ({ progress }) => {
    const pct = Math.floor(progress * 100);
    if (pct >= lastPct + 10) {
      lastPct = pct;
      console.log(`  ${pct}%`);
    }
  },
});

const sizeMB = (fs.statSync(outPath).size / 1024 / 1024).toFixed(2);
console.log(`Rendered: ${outPath} (${sizeMB} MB)`);
