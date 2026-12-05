// Serves dist/ locally and checks every page at phone and desktop sizes:
// no sideways scroll, no console errors, no broken local files, language toggle,
// idle page does no work. Writes full-page screenshots to .check/.
// Run: node tools/build.mjs && node tools/check.mjs
import http from 'node:http';
import { readFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { playwright } from './pw.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const out = path.join(root, '.check');
mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.join(dist, p);
  if (existsSync(f) && statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!existsSync(f)) { res.writeHead(404, { 'content-type': 'text/html' }); res.end(readFileSync(path.join(dist, '404.html'))); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
}).listen(0);
const base = `http://localhost:${server.address().port}`;

const { chromium } = playwright();
const browser = await chromium.launch();
const sizes = [['phone', { width: 390, height: 844 }, 2], ['desktop', { width: 1440, height: 900 }, 1]];
const pages = ['/', '/gym-os/', '/privasi/', '/nope'];
const only = process.argv.slice(2);
let fail = 0;
const bad = (m) => { fail++; console.log('  ✗', m); };

for (const [name, vp, dpr] of sizes) {
  for (const p of pages) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dpr, reducedMotion: only.includes('reduce') ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    const errors = [], missing = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/i\.ytimg|youtube/.test(m.text()) && !(p === '/nope' && /404/.test(m.text()))) errors.push(m.text()); });
    page.on('response', (r) => { if (r.url().startsWith(base) && r.status() >= 400 && !r.url().endsWith('/nope')) missing.push(r.status() + ' ' + r.url()); });
    await page.goto(base + p, { waitUntil: 'networkidle' });
    console.log(`${name} ${p}`);
    // scroll through so lazy images load and reveals fire
    const hgt = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < hgt; y += vp.height * 0.6) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(120); }
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(900);
    const over = await page.evaluate(() => {
      const w = document.documentElement.clientWidth; const o = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width && (r.right > w + 1) && getComputedStyle(el).position !== 'fixed' && !el.closest('.montage,.marquee,.menu,dialog') && !el.closest('.sec,.app,.hero')) o.push(el.className || el.tagName);
      }
      return { scroll: document.documentElement.scrollWidth > w, o: [...new Set(o)].slice(0, 6) };
    });
    if (over.scroll || over.o.length) bad(`sideways overflow: ${JSON.stringify(over)}`);
    const small = await page.evaluate(() => [...document.querySelectorAll('a,button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && r.height < 40 && !e.closest('.foot,.record,.quote,.prose,.foot-bot,.skip'); }).map((e) => (e.textContent || e.className).trim().slice(0, 30)).slice(0, 6));
    if (small.length && name === 'phone') bad('touch targets under 40px: ' + small.join(' | '));
    // text contrast (WCAG AA: 4.5:1, large text 3:1) against the real background
    const lowContrast = await page.evaluate(() => {
      const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number);
      const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
      const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); const v = rgb(cs.backgroundColor); if (v.length >= 3 && (v.length < 4 || v[3] > .5)) return v; if (cs.backgroundImage !== 'none' && e.tagName !== 'BODY') return null; } return [250, 250, 249]; };
      const out = [], seen = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const el = w.currentNode.parentElement; if (!w.currentNode.textContent.trim() || seen.has(el)) continue; seen.add(el);
        const cs = getComputedStyle(el); if (cs.display === 'none' || el.closest('[hidden],.menu,dialog,.montage,.skip') || !el.getBoundingClientRect().width) continue;
        const bg = bgOf(el); if (!bg) continue;
        const fg = rgb(cs.color), a = fg[3] ?? 1, mix = fg.slice(0, 3).map((c, i) => c * a + bg[i] * (1 - a));
        const L1 = lum(mix), L2 = lum(bg), cr = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
        const size = parseFloat(cs.fontSize), large = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700);
        if (cr < (large ? 3 : 4.5)) out.push(cr.toFixed(2) + ' "' + el.textContent.trim().slice(0, 30) + '"');
        // owner rule: no grey text on a light background (black only; brand colours of sub-brands allowed)
        const light = (bg[0] + bg[1] + bg[2]) / 3 > 200, spread = Math.max(...mix) - Math.min(...mix);
        if (light && spread < 24 && (mix[0] + mix[1] + mix[2]) > 0) out.push('grey on white "' + el.textContent.trim().slice(0, 30) + '"');
      }
      return out.slice(0, 6);
    });
    if (lowContrast.length) bad('low text contrast: ' + lowContrast.join(' | '));
    if (errors.length) bad('errors: ' + errors.join(' | '));
    if (missing.length) bad('missing files: ' + missing.join(' | '));
    const slug = p === '/' ? 'home' : p.replace(/\//g, '');
    await page.screenshot({ path: `${out}/${slug}-${name}.png`, fullPage: true });
    if (p === '/') {
      await page.screenshot({ path: `${out}/home-${name}-fold.png` });
      // language toggle
      await page.click('.lang');
      const h1 = await page.textContent('h1');
      if (!/Made to move/.test(h1)) bad('EN toggle did not switch the headline: ' + h1);
      const wa = await page.getAttribute('a[data-wa]', 'href');
      if (!/Hi%20XNK/.test(wa)) bad('EN toggle did not switch WhatsApp text');
      const untranslated = await page.evaluate(() => [...document.querySelectorAll('[data-t]')].filter((e) => !e.textContent.trim()).length);
      if (untranslated) bad(untranslated + ' empty strings in EN');
      await page.screenshot({ path: `${out}/home-${name}-en-fold.png` });
      await page.click('.lang');
      // idle: after 70 s of no input nothing should keep animating (loops stop themselves)
      if (only.includes('idle')) {
        await page.waitForTimeout(70000);
        const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName || a.constructor.name));
        if (running.length) bad('animations still running after 70 s idle: ' + running.join(', '));
      }
    }
    await ctx.close();
  }
}
await browser.close();
server.close();
console.log(fail ? `\n${fail} problem(s)` : '\nall checks passed');
process.exit(fail ? 1 : 0);
