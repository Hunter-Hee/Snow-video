import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const langIdx = args.indexOf('--lang');
const lang = langIdx !== -1 ? args[langIdx + 1] : 'en';
const targetIdx = args.indexOf('--out');
const outDir = path.resolve(
  targetIdx !== -1 ? args[targetIdx + 1] : path.join(process.cwd(), 'public', 'fonts')
);

const CACHE_DIR = path.join(os.homedir(), '.agents', 'assets', 'snow-video-fonts');
fs.mkdirSync(CACHE_DIR, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });

const SF_RAW = 'https://raw.githubusercontent.com/sahibjotsaggu/San-Francisco-Pro-Fonts/master';
const SF_FILES = [
  'SF-Pro-Display-Regular.otf',
  'SF-Pro-Display-Medium.otf',
  'SF-Pro-Display-Semibold.otf',
  'SF-Pro-Display-Bold.otf',
  'SF-Pro-Text-Regular.otf',
  'SF-Pro-Text-Medium.otf',
  'SF-Pro-Text-Semibold.otf',
  'SF-Pro-Text-Bold.otf',
];

const MISANS_RAW = 'https://raw.githubusercontent.com/dsrkafuu/misans/main/raw/ttf';
const MISANS_FILES = [
  'MiSans-Regular.ttf',
  'MiSans-Medium.ttf',
  'MiSans-Semibold.ttf',
  'MiSans-Bold.ttf',
];

async function ensureFont(file, baseUrl) {
  const cached = path.join(CACHE_DIR, file);
  const dest = path.join(outDir, file);

  if (!fs.existsSync(cached) || fs.statSync(cached).size < 50_000) {
    const url = `${baseUrl}/${file}`;
    console.log(`Downloading ${file} to shared cache...`);
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(cached, buf);
    console.log(`Cached ${file} (${(buf.length / 1024).toFixed(1)} KB)`);
  } else {
    console.log(`Cache hit: ${file}`);
  }

  fs.copyFileSync(cached, dest);
}

async function main() {
  for (const file of SF_FILES) {
    await ensureFont(file, SF_RAW);
  }
  if (lang === 'zh') {
    for (const file of MISANS_FILES) {
      await ensureFont(file, MISANS_RAW);
    }
  }
  console.log(`Fonts ready in ${outDir} (cache: ${CACHE_DIR})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
