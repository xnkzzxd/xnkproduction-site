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
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="4" fill="#000"/><g transform="translate(12 13) scale(${40 / 948})"><path d="${M.d}" fill="#fff"/></g></svg>`);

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

const icon = (size, pad) => `<!doctype html><body style="margin:0;width:${size}px;height:${size}px;background:#000;display:grid;place-items:center">
<div style="width:${size * (1 - pad * 2)}px">${svgMark('#fff')}</div></body>`;
await shot(icon(512, 0.2), 512, 512, path.join(pub, 'icon-512.png'));
await shot(icon(192, 0.2), 192, 192, path.join(pub, 'icon-192.png'));
await shot(icon(180, 0.2), 180, 180, path.join(pub, 'apple-touch-icon.png'));
await shot(icon(64, 0.14), 64, 64, path.join(root, '.f64.png'));
execFileSync('convert', [path.join(root, '.f64.png'), '-define', 'icon:auto-resize=48,32,16', path.join(pub, 'favicon.ico')]);
execFileSync('rm', [path.join(root, '.f64.png')]);

// Open Graph card: black band, Anton English keyword, Inter sentence (brand board, section 11)
const og = ({ label, big, line, img, imgW }) => `<!doctype html><html><head><style>
@font-face{font-family:I;src:url(${f('fonts/inter.woff2')});font-weight:100 900}
@font-face{font-family:A;src:url(${f('fonts/anton.woff2')})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;background:#000;color:#FAFAF9;font-family:I;position:relative}
.shot{position:absolute;right:-70px;top:80px;width:${imgW}px;border:1px solid rgba(255,255,255,.25);border-radius:4px;transform:rotate(-6deg);opacity:.9}
.fade{position:absolute;inset:0;background:linear-gradient(90deg,#000 40%,rgba(0,0,0,.65) 64%,rgba(0,0,0,.15))}
.in{position:absolute;left:72px;top:64px;bottom:64px;width:660px;display:flex;flex-direction:column}
.top{display:flex;align-items:center;gap:16px;font:900 30px/1 I;letter-spacing:.3em}
.top svg{width:44px}
.lab{margin-top:auto;font:600 17px/1 I;letter-spacing:.16em;text-transform:uppercase;color:#B4B4AE}
h1{font-family:A;font-weight:400;font-size:132px;line-height:.9;text-transform:uppercase;margin-top:20px}
p{font-size:28px;line-height:1.3;color:#FAFAF9;margin-top:24px;max-width:600px}
p b{font-weight:800}
</style></head><body>
<img class="shot" src="${f(img)}"><div class="fade"></div>
<div class="in"><div class="top">${svgMark('#fff')}XNK</div><div class="lab">${label}</div><h1>${big}</h1><p>${line}</p></div>
</body></html>`;

const plain = (s) => s.replace(/\s*\|\s*/g, ' ');
await shot(og({ label: 'XNK Production · Purwokerto', big: C.hero.title.en, line: '<b>' + C.hero.title.id + '</b> ' + C.hero.sub.id, img: 'img/shots/klien-desktop.webp', imgW: 760 }), 1200, 630, path.join(root, '.og.png'));
execFileSync('convert', [path.join(root, '.og.png'), '-quality', '88', path.join(assets, 'og.png')]);
await shot(og({ label: 'XNK Gym OS', big: 'Gym OS', line: '<b>' + plain(C.gymos.title.id) + '</b> Membership, kasir, check-in, PT & kelas, staf, laporan owner.', img: 'img/shots/gymos-owner.webp', imgW: 900 }), 1200, 630, path.join(root, '.og.png'));
execFileSync('convert', [path.join(root, '.og.png'), '-quality', '88', path.join(assets, 'og-gymos.png')]);
execFileSync('rm', [path.join(root, '.og.png')]);
await b.close();
console.log('brand assets written');
