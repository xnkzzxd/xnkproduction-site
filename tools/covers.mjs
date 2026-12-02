// Renders a designed cover for every video in content.js from its thumbnail.
// Input:  src/assets/img/thumbs/<id>.webp  (YouTube thumbnail, 1280x720)
// Output: src/assets/img/covers/<id>.webp  (1280x720) and <id>-sm.webp (640x360)
// Run: node tools/covers.mjs   (needs Playwright; output is committed)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import content from '../content.js';
import { playwright } from './pw.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const asset = (p) => pathToFileURL(path.join(root, 'src/assets', p)).href;
const outDir = path.join(root, 'src/assets/img/covers');
mkdirSync(outDir, { recursive: true });

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function html(v, i) {
  const tc = `00:0${(i % 9) + 1}:${String((12 + i * 7) % 60).padStart(2, '0')}:${String((i * 5) % 24).padStart(2, '0')}`;
  return `<!doctype html><html><head><style>
@font-face{font-family:IT;src:url(${asset('fonts/inter-tight.woff2')}) format('woff2');font-weight:100 900}
@font-face{font-family:JB;src:url(${asset('fonts/jetbrains-mono.woff2')}) format('woff2');font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1280px;height:720px;overflow:hidden;background:#000;font-family:IT}
.img{position:absolute;inset:0;background:url(${asset('img/frames/' + v.id + '-' + (v.frame || 1) + '.webp')}) ${v.fx}% ${v.fy}%/cover no-repeat;
  transform:scale(${v.zoom});transform-origin:${v.fx}% ${v.fy}%;
  filter:grayscale(.15) contrast(1.12) brightness(.82) saturate(.9)}
.tint{position:absolute;inset:0;background:
  radial-gradient(120% 90% at 85% 10%,rgba(217,31,38,.22),transparent 55%),
  linear-gradient(180deg,rgba(0,0,0,.45) 0%,rgba(0,0,0,0) 26%,rgba(0,0,0,0) 50%,rgba(0,0,0,.88) 100%),
  linear-gradient(90deg,rgba(0,0,0,.4),transparent 55%)}
.grain{position:absolute;inset:0;opacity:.22;mix-blend-mode:overlay}
.bar{position:absolute;left:0;right:0;height:44px;background:#000}
.bar.t{top:0}.bar.b{bottom:0}
.c{position:absolute;width:34px;height:34px;border-color:rgba(255,255,255,.75);border-style:solid;border-width:0}
.c1{top:70px;left:44px;border-top-width:2px;border-left-width:2px}
.c2{top:70px;right:44px;border-top-width:2px;border-right-width:2px}
.c3{bottom:70px;left:44px;border-bottom-width:2px;border-left-width:2px}
.c4{bottom:70px;right:44px;border-bottom-width:2px;border-right-width:2px}
.hud{position:absolute;top:84px;left:96px;right:96px;display:flex;justify-content:space-between;font:600 17px/1 JB;color:rgba(255,255,255,.85);letter-spacing:.08em}
.rec{display:flex;align-items:center;gap:10px}.dot{width:13px;height:13px;border-radius:50%;background:#D91F26;box-shadow:0 0 18px #D91F26}
.meta{position:absolute;left:96px;right:96px;bottom:96px}
.cat{font:600 18px/1 JB;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.8);display:flex;gap:14px;align-items:center;margin-bottom:18px}
.cat i{display:inline-block;width:34px;height:2px;background:#D91F26}
h1{font-weight:850;font-size:${v.title.length > 26 ? 62 : 78}px;line-height:.98;letter-spacing:-.035em;color:#fff;max-width:1000px;text-wrap:balance}
.yr{position:absolute;right:96px;bottom:96px;font:500 18px/1 JB;color:rgba(255,255,255,.7);letter-spacing:.1em}
</style></head><body>
<div class="img"></div><div class="tint"></div>
<svg class="grain" width="1280" height="720"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>
<div class="bar t"></div><div class="bar b"></div>
<div class="c c1"></div><div class="c c2"></div><div class="c c3"></div><div class="c c4"></div>
<div class="hud"><span class="rec"><span class="dot"></span>REC&nbsp;&nbsp;${tc}</span><span>XNK · ${String(i + 1).padStart(2, '0')}/${String(content.video.items.length).padStart(2, '0')}</span></div>
<div class="meta"><div class="cat"><i></i>${esc(v.cat.id)}</div><h1>${esc(v.title)}</h1></div>
<div class="yr">${v.year}</div>
</body></html>`;
}

const { chromium } = playwright();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const tmp = path.join(root, '.cover-tmp.html');
for (const [i, v] of content.video.items.entries()) {
  writeFileSync(tmp, html(v, i));
  await page.goto(pathToFileURL(tmp).href);
  await page.evaluate(() => document.fonts.ready);
  const png = path.join(outDir, v.id + '.png');
  await page.screenshot({ path: png });
  execFileSync('convert', [png, '-quality', '78', '-define', 'webp:method=6', path.join(outDir, v.id + '.webp')]);
  execFileSync('convert', [png, '-resize', '640x360', '-quality', '76', '-define', 'webp:method=6', path.join(outDir, v.id + '-sm.webp')]);
  execFileSync('rm', [png]);
  console.log('cover', v.id, v.title);
}
execFileSync('rm', ['-f', tmp]);
await browser.close();
