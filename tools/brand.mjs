// Renders favicons, app icons and Open Graph images from the XNK mark.
// Run: node tools/brand.mjs   (needs Playwright + ImageMagick; output is committed)
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import C from '../content.js';
import { playwright } from './pw.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'src/public');
const assets = path.join(root, 'src/assets');
const M = JSON.parse(readFileSync(path.join(root, 'src/mark.json'), 'utf8'));
const svgMark = (fill) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${M.viewBox}"><path d="${M.d}" fill="${fill}"/></svg>`;
const f = (p) => pathToFileURL(path.join(assets, p)).href;

// favicon.svg: white mark on black, works on light and dark tabs
writeFileSync(path.join(pub, 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0A0A0A"/><g transform="translate(12 13) scale(${40 / 948})"><path d="${M.d}" fill="#fff"/></g><circle cx="54" cy="10" r="5" fill="#D91F26"/></svg>`);

const { chromium } = playwright();
const b = await chromium.launch();
const page = await b.newPage();

async function shot(html, w, hgt, out) {
  await page.setViewportSize({ width: w, height: hgt });
  const tmp = path.join(root, '.brand-tmp.html');
  writeFileSync(tmp, html);
  await page.goto(pathToFileURL(tmp).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out });
  execFileSync('rm', [tmp]);
}

const icon = (size, pad) => `<!doctype html><body style="margin:0;width:${size}px;height:${size}px;background:#0A0A0A;display:grid;place-items:center">
<div style="width:${size * (1 - pad * 2)}px">${svgMark('#fff')}</div></body>`;
await shot(icon(512, 0.2), 512, 512, path.join(pub, 'icon-512.png'));
await shot(icon(192, 0.2), 192, 192, path.join(pub, 'icon-192.png'));
await shot(icon(180, 0.2), 180, 180, path.join(pub, 'apple-touch-icon.png'));
await shot(icon(64, 0.14), 64, 64, path.join(root, '.f64.png'));
execFileSync('convert', [path.join(root, '.f64.png'), '-define', 'icon:auto-resize=48,32,16', path.join(pub, 'favicon.ico')]);
execFileSync('rm', [path.join(root, '.f64.png')]);

const og = ({ eyebrow, title, sub, accent, img, imgW }) => `<!doctype html><html><head><style>
@font-face{font-family:IT;src:url(${f('fonts/inter-tight.woff2')});font-weight:100 900}
@font-face{font-family:JB;src:url(${f('fonts/jetbrains-mono.woff2')});font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;background:#0A0A0A;color:#F5F5F3;font-family:IT;position:relative}
.glow{position:absolute;right:-180px;top:-200px;width:900px;height:900px;background:radial-gradient(closest-side,${accent}55,transparent)}
.shot{position:absolute;right:-60px;top:70px;width:${imgW}px;border-radius:18px;border:1px solid rgba(255,255,255,.18);transform:rotate(-6deg);box-shadow:0 40px 80px rgba(0,0,0,.7);opacity:.95}
.fade{position:absolute;inset:0;background:linear-gradient(90deg,#0A0A0A 38%,rgba(10,10,10,.6) 62%,rgba(10,10,10,.1))}
.in{position:absolute;left:72px;top:64px;bottom:64px;width:640px;display:flex;flex-direction:column}
.top{display:flex;align-items:center;gap:16px;font:800 34px/1 IT;letter-spacing:-.02em}
.top svg{width:46px}
.eye{font:600 18px/1 JB;letter-spacing:.16em;text-transform:uppercase;color:#9a9a95;margin-top:auto;display:flex;align-items:center;gap:12px}
.eye i{width:12px;height:12px;border-radius:50%;background:${accent};box-shadow:0 0 16px ${accent}}
h1{font-weight:900;font-size:92px;line-height:.92;letter-spacing:-.05em;margin-top:22px}
p{font-size:26px;line-height:1.3;color:#B9B9B4;margin-top:22px;max-width:560px}
</style></head><body>
<div class="glow"></div><img class="shot" src="${f(img)}"><div class="fade"></div>
<div class="in"><div class="top">${svgMark('#fff')}XNK</div><div class="eye"><i></i>${eyebrow}</div><h1>${title}</h1><p>${sub}</p></div>
</body></html>`;

await shot(og({ eyebrow: 'XNK Production · Purwokerto', title: C.hero.title.id, sub: C.hero.sub.id, accent: '#D91F26', img: 'img/shots/klien-desktop.webp', imgW: 760 }), 1200, 630, path.join(root, '.og.png'));
execFileSync('convert', [path.join(root, '.og.png'), '-quality', '88', path.join(assets, 'og.png')]);
await shot(og({ eyebrow: 'XNK Gym OS', title: C.gymos.title.id, sub: 'Membership, kasir, check-in, PT & kelas, staf, laporan owner.', accent: '#30D158', img: 'img/shots/gymos-owner.webp', imgW: 900 }), 1200, 630, path.join(root, '.og.png'));
execFileSync('convert', [path.join(root, '.og.png'), '-quality', '88', path.join(assets, 'og-gymos.png')]);
execFileSync('rm', [path.join(root, '.og.png')]);
await b.close();
console.log('brand assets written');
