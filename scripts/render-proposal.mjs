/**
 * Stage 1 Visual Proposal Renderer.
 * Usage:
 *   node render-proposal.mjs --config proposal.json
 *
 * proposal.json schema:
 * {
 *   "productName": "Acme Studio",
 *   "urlText": "app.acme.dev",
 *   "screenshotPath": "/abs/path/to/product-ui.png",
 *   "outputPath": "/abs/path/to/proposal-pairings.png",
 *   "chromeTheme": "light",
 *   "options": [
 *     { "label": "Option A · P1 + F2 + E1 + S1 (Recommended)", "bg": "#E5E5EA", "text": "#000000", "headline": "Workflow reimagined", "framingPct": "92%", "note": "Balanced Apple Light Gray with ultra-thin breathing margin." }
 *   ]
 * }
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const args = process.argv.slice(2);
const cfgIdx = args.indexOf('--config');
if (cfgIdx === -1) {
  console.error('Usage: node render-proposal.mjs --config <proposal.json>');
  process.exit(1);
}
const cfgPath = path.resolve(args[cfgIdx + 1]);
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));

const require = createRequire(path.join(process.cwd(), 'package.json'));
const { openBrowser } = require('@remotion/renderer');

const CHROME_CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
];
const CHROME = CHROME_CANDIDATES.find((p) => fs.existsSync(p));

const FONT_CACHE = path.join(os.homedir(), '.agents', 'assets', 'snow-video-fonts');
function loadFontB64(file) {
  const p = path.join(FONT_CACHE, file);
  if (!fs.existsSync(p)) return '';
  return `data:font/otf;base64,${fs.readFileSync(p).toString('base64')}`;
}

const disp600 = loadFontB64('SF-Pro-Display-Semibold.otf');
const text400 = loadFontB64('SF-Pro-Text-Regular.otf');
const text600 = loadFontB64('SF-Pro-Text-Semibold.otf');

const uiImgExt = path.extname(cfg.screenshotPath).toLowerCase() === '.jpg' ? 'jpeg' : 'png';
const uiB64 = `data:image/${uiImgExt};base64,${fs.readFileSync(cfg.screenshotPath).toString('base64')}`;
const isDarkChrome = cfg.chromeTheme === 'dark';

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${disp600 ? `@font-face{font-family:'SF Pro Display';font-weight:600;src:url('${disp600}') format('opentype');}` : ''}
${text400 ? `@font-face{font-family:'SF Pro Text';font-weight:400;src:url('${text400}') format('opentype');}` : ''}
${text600 ? `@font-face{font-family:'SF Pro Text';font-weight:600;src:url('${text600}') format('opentype');}` : ''}
*{box-sizing:border-box;margin:0;padding:0;}
body{font-family:'SF Pro Text',-apple-system,'Microsoft YaHei',sans-serif;background:#F4F5F7;color:#111318;-webkit-font-smoothing:antialiased;}
.sheet{width:1920px;padding:40px 48px 48px;}
.hdr{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:26px;padding-bottom:16px;border-bottom:1px solid rgba(0,0,0,0.09);}
.title{font-family:'SF Pro Display','Microsoft YaHei',sans-serif;font-size:32px;font-weight:600;letter-spacing:-0.025em;}
.sub{font-size:14.5px;color:#555963;margin-top:4px;}
.grid{display:flex;flex-direction:column;gap:20px;}
.card{background:#FFF;border-radius:16px;border:1px solid rgba(0,0,0,0.08);padding:18px 22px;display:grid;grid-template-columns:340px 1fr 1fr;gap:20px;align-items:center;}
.frame-col{display:flex;flex-direction:column;gap:6px;}
.frame-cap{font-size:12px;font-weight:600;color:#555963;}
.frame169{width:100%;aspect-ratio:16/9;border-radius:10px;display:flex;align-items:center;justify-content:center;overflow:hidden;border:1px solid rgba(0,0,0,0.08);}
.hero{font-family:'SF Pro Display',sans-serif;font-size:38px;font-weight:600;letter-spacing:-0.028em;text-shadow:2px 4px 4px rgba(0,0,0,0.13),6px 12px 14px rgba(0,0,0,0.09);}
</style></head><body><div class="sheet">
  <div class="hdr">
    <div>
      <div style="font-size:12px;font-weight:600;letter-spacing:0.08em;color:#0071E3;text-transform:uppercase;">SNOW-VIDEO · STAGE 1 VISUAL PROPOSAL</div>
      <div class="title">${cfg.productName} — 配色与景别搭配对比提案</div>
      <div class="sub">请从下列受控配色与景别方案中选择一组，确认后立即进入 Stage 2 工程组装与自动化 QA</div>
    </div>
  </div>
  <div class="grid">
    ${cfg.options.map((opt) => {
      const pct = opt.framingPct || '92%';
      const full = pct === '100%';
      const barBg = isDarkChrome ? 'rgba(38,40,46,0.92)' : 'rgba(255,255,255,0.90)';
      return `
      <div class="card">
        <div>
          <div style="font-family:'SF Pro Display','Microsoft YaHei';font-size:20px;font-weight:600;">${opt.label}</div>
          <div style="font-family:Consolas,monospace;font-size:12.5px;color:#555963;margin-top:8px;">BG ${opt.bg} · TX ${opt.text} · Framing ${pct}</div>
          <div style="font-size:13px;color:#4B515C;margin-top:10px;line-height:1.55;">${opt.note || ''}</div>
        </div>
        <div class="frame-col">
          <div class="frame-cap">Intertitle 过场效果</div>
          <div class="frame169" style="background:${opt.bg};">
            <div class="hero" style="color:${opt.text};">${opt.headline}</div>
          </div>
        </div>
        <div class="frame-col">
          <div class="frame-cap">实机产品窗框效果</div>
          <div class="frame169" style="background:${opt.bg};">
            <div style="width:${pct};height:${full ? '100%' : '89%'};border-radius:${full ? '0px' : '11px'};overflow:hidden;background:#FFF;display:flex;flex-direction:column;box-shadow:${full ? 'none' : '0 0 0 0.5px rgba(0,0,0,0.10),2px 4px 8px -2px rgba(0,0,0,0.08),10px 22px 34px -8px rgba(0,0,0,0.14)'};">
              <div style="height:22px;background:${barBg};border-bottom:1px solid rgba(0,0,0,0.07);display:flex;align-items:center;padding:0 9px;position:relative;flex-shrink:0;">
                <div style="display:flex;gap:4.5px;">
                  <span style="width:6.5px;height:6.5px;border-radius:50%;background:#FF5F56;"></span>
                  <span style="width:6.5px;height:6.5px;border-radius:50%;background:#FFBD2E;"></span>
                  <span style="width:6.5px;height:6.5px;border-radius:50%;background:#27C93F;"></span>
                </div>
                <div style="position:absolute;left:50%;transform:translateX(-50%);font-size:7.5px;color:${isDarkChrome ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.55)'};">${cfg.urlText || ''}</div>
              </div>
              <img src="${uiB64}" style="flex:1;width:100%;height:100%;object-fit:cover;object-position:top center;display:block;" />
            </div>
          </div>
        </div>
      </div>`;
    }).join('')}
  </div>
</div></body></html>`;

const tmpHtml = path.join(os.tmpdir(), `snow_proposal_${Date.now()}.html`);
fs.writeFileSync(tmpHtml, html, 'utf8');

const browser = await openBrowser('chrome', {
  ...(CHROME ? { browserExecutable: CHROME } : {}),
  chromiumOptions: { headless: true },
});
try {
  const page = await browser.newPage({ context: () => null, logLevel: 'error', indent: false, pageIndex: 0 });
  await page.setViewport({ width: 1920, height: 1200, deviceScaleFactor: 1 });
  await page.goto({ url: pathToFileURL(tmpHtml).href, timeout: 30000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) => setTimeout(r, 150));
  });
  const actualH = await page.evaluate(() => Math.ceil(document.querySelector('.sheet').getBoundingClientRect().height));
  await page.setViewport({ width: 1920, height: actualH, deviceScaleFactor: 1 });
  await new Promise((r) => setTimeout(r, 80));
  const res = await page._client().send('Page.captureScreenshot', { format: 'png' });
  const base64 = res?.value?.data ?? res?.data;
  fs.mkdirSync(path.dirname(cfg.outputPath), { recursive: true });
  fs.writeFileSync(cfg.outputPath, Buffer.from(base64, 'base64'));
  console.log(`Proposal sheet saved: ${cfg.outputPath} (1920x${actualH})`);
  await page.close();
} finally {
  await browser.close({ silent: true });
  if (fs.existsSync(tmpHtml)) fs.unlinkSync(tmpHtml);
}
